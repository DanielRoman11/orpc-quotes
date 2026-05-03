import { orpc, client } from "@/lib/orpc";
import { useAuth } from "@/stores/auth";
import {
  normalizeItems,
  getErrorMessage,
  toOptionalDateString,
  normalizeClient,
} from "@/utils/common";
import { useCreateQuoteClient } from "./useCreateQuoteClient";
import { useCreateQuoteItems } from "./useCreateQuoteItems";
import { useCreateQuoteProducts } from "./useCreateQuoteProducts";
import { today, getLocalTimeZone } from "@internationalized/date";
import {
  type CreateQuoteInput,
  type Quote,
  type UpdateQuoteInput,
} from "@repo/contract";

import { useQueryClient, useMutation } from "@tanstack/vue-query";
import type { DateValue } from "reka-ui";
import { computed, ref, watch, onMounted, type Ref } from "vue";
import { useRouter } from "vue-router";
import { toast } from "vue-sonner";

type EditableQuoteResponse = Quote & {
  author?: string | { id?: number; name?: string | null } | null;
};

export function useCreateQuote(quoteId?: string) {
  const { user } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const isEditMode = computed(() => Boolean(quoteId));
  const isLoadingQuote = ref(false);
  const localTimeZone = getLocalTimeZone();

  const form: Ref<CreateQuoteInput> = ref<CreateQuoteInput>({
    createdAt: today(localTimeZone).toDate(localTimeZone),
    expireDate: today(localTimeZone).add({ days: 15 }).toDate(localTimeZone),
    currency: "COP",
    approvedBy: undefined,
    client: { companyName: "", personType: "company" },
    items: [],
    status: "draft",
  });

  function resetDynamicInputs() {
    itemState.resetDynamicInputs();
  }

  function populateFormFromQuote(quote: EditableQuoteResponse) {
    const authorValue = quote.author as
      | string
      | { name?: string | null }
      | null
      | undefined;
    const author =
      typeof authorValue === "string"
        ? authorValue
        : authorValue &&
            typeof authorValue === "object" &&
            typeof authorValue.name === "string"
          ? authorValue.name
          : (user.value?.name ?? "");

    form.value = {
      ...quote,
      author,
      approvedBy: quote.approvedBy?.id ?? undefined,
      client: {
        companyName: quote.client.companyName,
        personType: quote.client.personType ?? "company",
        id: quote.client.id,
      },
      items: (normalizeItems(quote.items) as CreateQuoteInput["items"]) ?? [],
    };

    clientState.setSelectedClient(quote.client);
    resetDynamicInputs();
  }

  const errors = ref<
    Record<string, unknown> & { itemsFields?: Record<string, string>[] }
  >({});

  function validateForm() {
    const err: Record<string, unknown> & {
      itemsFields: Record<string, string>[];
    } = {
      itemsFields: [],
    };

    if (!form.value.createdAt) err.createdAt = "Creation date is required.";
    if (!form.value.currency) err.currency = "Currency is required.";
    if (!form.value.client.companyName)
      err.companyName = "The client is required.";
    if (!form.value.items.length) err.items = "At least one item is required.";

    form.value.items.forEach((item, idx) => {
      const itemErr: Record<string, string> = {};
      if (!item.quantity || item.quantity <= 0)
        itemErr.quantity = "Quantity is required (>0).";
      if (!item.product.description || item.product.description.length < 5)
        itemErr.description = "Description is required (min 5 chars).";
      if (
        !item.product.unit ||
        item.product.unit.length < 1 ||
        item.product.unit.length > 20
      )
        itemErr.unit = "Unit is required (1-20 chars).";
      err.itemsFields[idx] = itemErr;
    });

    errors.value = err;

    return (
      Object.keys(err).filter((key) => key !== "itemsFields").length === 0 &&
      err.itemsFields.every((itemErr) => Object.keys(itemErr).length === 0)
    );
  }

  const isFormValid = computed(() => validateForm());

  const itemState = useCreateQuoteItems(form);
  const clientState = useCreateQuoteClient(form);

  const calendarInput = ref(today(getLocalTimeZone())) as Ref<DateValue>;
  const productState = useCreateQuoteProducts(form);

  function formatCurrency(value: number) {
    const currency = form.value.currency || "USD";
    return value.toLocaleString("en-US", { style: "currency", currency });
  }

  function getCategorySubtotal(cat: string) {
    return form.value.items
      .filter((item) => (item.category?.trim() || "No category") === cat)
      .reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 0), 0);
  }

  const totalGeneral = computed(() => {
    return form.value.items.reduce(
      (sum, item) => sum + (item.price || 0) * (item.quantity || 0),
      0,
    );
  });

  const createQuoteMutation = useMutation(
    orpc.quote.create.mutationOptions({
      onSuccess: async () => {
        toast.success("Quote Created", {
          description: "The quote has been generated sucessfully.",
        });
        await queryClient.invalidateQueries({ queryKey: ["quotes-list"] });
      },
      onError: (error) => {
        toast.error("Error creating quote", {
          description: getErrorMessage(error),
        });
      },
    }),
  );

  const updateQuoteByIdMutation = useMutation(
    orpc.quote.update.mutationOptions({
      onSuccess: async () => {
        toast.success("Quote Updated", {
          description: `The quote ${quoteId} has been updated.`,
        });
        await queryClient.invalidateQueries({ queryKey: ["quotes-list"] });
      },
      onError: (error) => {
        toast.error("Error updating quote", {
          description: getErrorMessage(error),
        });
      },
    }),
  );

  async function loadQuote() {
    if (!quoteId) return;

    isLoadingQuote.value = true;
    try {
      const quote = (await client.quote.find({
        id: quoteId,
      })) as EditableQuoteResponse;
      populateFormFromQuote(quote);
    } catch (error) {
      toast.error("Error loading quote", {
        description: getErrorMessage(error),
      });
      router.push("/quotes");
    } finally {
      isLoadingQuote.value = false;
    }
  }

  async function submitForm() {
    if (!validateForm()) return;

    isLoadingQuote.value = true;
    try {
      const payload: CreateQuoteInput = {
        ...form.value,
        createdAt: toOptionalDateString(form.value.createdAt),
        currency: form.value.currency as CreateQuoteInput["currency"],
        client: normalizeClient(form.value.client),
        items: normalizeItems(
          form.value.items.map((item) => ({
            quantity: item.quantity ?? 0,
            price: item.price ?? undefined,
            category: item.category,
            product: {
              description: item.product.description,
              unit: item.product.unit,
              id: item.product.id,
            },
          })),
        )!,
      };

      quoteId
        ? await updateQuoteByIdMutation.mutateAsync({ id: quoteId, ...payload })
        : await createQuoteMutation.mutateAsync(payload);

      router.push("/quotes");
    } catch (error) {
      console.error(error);
    } finally {
      isLoadingQuote.value = false;
    }
  }

  function updateForm(updates: UpdateQuoteInput) {
    form.value = { ...form.value, ...updates };
  }

  onMounted(() => {
    void loadQuote();
  });

  watch(
    () => user.value?.name,
    (authorName) => {
      if (authorName) {
        form.value.author = authorName;
      }
    },
    { immediate: true },
  );

  watch(
    form,
    (newValue) => {
      console.log("nuevo:", JSON.stringify(newValue, null, 2));
    },
    { deep: true },
  );

  return {
    form,
    isEditMode,
    isLoadingQuote,
    errors,
    isFormValid,
    updateForm,
    ...itemState,
    ...clientState,
    calendarInput,
    ...productState,
    formatCurrency,
    getCategorySubtotal,
    totalGeneral,
    submitForm,
  };
}
