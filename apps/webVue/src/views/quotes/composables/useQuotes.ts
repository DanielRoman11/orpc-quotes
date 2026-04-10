import { client, orpc } from "@/lib/orpc";
import { requestJson } from "@/lib/http";
import { useAuth } from "@/stores/auth";
import { ApprovedBy } from "@/utils/enums";
import type { InferClientInputs, InferClientOutputs } from "@orpc/client";
import type {
  Client as QuoteClient,
  Product,
  Quote,
  QuoteItem,
} from "@repo/contract";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import BigNumber from "bignumber.js";
import { useToast } from "primevue";
import { computed, onMounted, ref, watch } from "vue";
import { useRouter } from "vue-router";

type QuoteClientInput = Pick<QuoteClient, "companyName"> &
  Partial<Omit<QuoteClient, "companyName">>;
type ClientInputs = InferClientInputs<typeof client>;
type ClientOutputs = InferClientOutputs<typeof client>;
type QuoteListOutput = ClientOutputs["quote"]["list"];
type CreateQuoteInput = ClientInputs["quote"]["create"];
type UpdateQuoteInput = ClientInputs["quote"]["update"];
type ProductListOutput = {
  data: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};

type QuoteItemInput = {
  quantity: number;
  price?: number;
  category?: string;
  annotations?: string;
  product: {
    id?: number;
    description: string;
    unit: string;
  };
};

function toOptionalNumber(value: unknown) {
  if (value === null || value === undefined || value === "") return undefined;

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function toOptionalString(value: unknown) {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : undefined;
}

function toOptionalDateString(value: Date | string | null | undefined) {
  if (!value) return undefined;

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;

  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function normalizeClient(
  clientValue: Quote["client"] | QuoteClientInput | null | undefined,
): QuoteClientInput | undefined {
  if (!clientValue?.companyName) return undefined;

  return {
    id: clientValue.id,
    companyName: clientValue.companyName.trim(),
    email: clientValue.email ?? undefined,
    contact: clientValue.contact ?? undefined,
    phoneNumber: clientValue.phoneNumber ?? undefined,
    personType: clientValue.personType ?? "Juridica",
  };
}

function normalizeItems(items: Array<QuoteItem | QuoteItemInput> | undefined) {
  if (!items) return undefined;

  return items.map((item) => ({
    quantity: Number(item.quantity),
    price: toOptionalNumber(item.price),
    category: toOptionalString(item.category),
    annotations: toOptionalString(item.annotations),
    product: {
      id: item.product.id,
      description: item.product.description.trim(),
      unit: item.product.unit.trim(),
    },
  }));
}

function normalizeQuoteUpdateInput(quote: Quote): UpdateQuoteInput {
  return {
    id: quote.id,
    expireDate: toOptionalDateString(quote.expireDate),
    annotations: toOptionalString(quote.annotations),
    currency: quote.currency,
    status: quote.status,
    approvedBy: quote.approvedBy ?? undefined,
    items: normalizeItems(quote.items),
    client: normalizeClient(quote.client),
    createdAt: toOptionalDateString(quote.createdAt),
  };
}

function getErrorMessage(error: unknown, fallback = "Error desconocido") {
  if (error instanceof Error && error.message) return error.message;

  if (typeof error === "object" && error !== null) {
    const maybeError = error as {
      message?: string | string[];
      data?: { message?: string | string[] };
      cause?: { message?: string | string[] };
    };

    const message =
      maybeError.data?.message ??
      maybeError.cause?.message ??
      maybeError.message;
    if (Array.isArray(message)) return message.join(", ");
    if (typeof message === "string" && message.length > 0) return message;
  }

  return fallback;
}

export default function useQuotes() {
  const { getAuthorImage: fetchAuthorImage } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const search = ref<string>("");
  const debouncedSearch = ref("");
  const quotes = ref<Quote[]>([]);
  const editingRows = ref([]);
  const expandedRows = ref([]);
  const dialogVisible = ref(false);
  const selectedQuote = ref<Quote | null>(null);
  const errors = ref<unknown[]>([]);
  const authorImages = ref(new Map<string, string | null>());

  const quotesQuery = useQuery({
    queryKey: ["quotes-list", debouncedSearch],
    enabled: false,
    queryFn: async (): Promise<QuoteListOutput> => {
      const params = new URLSearchParams({
        page: "1",
        limit: "20",
        search: debouncedSearch.value,
        distribute: "true",
      });

      return requestJson<QuoteListOutput>(`/quote?${params.toString()}`);
    },
  });

  const updateQuoteMutation = useMutation({
    mutationFn: async (quote: UpdateQuoteInput) => {
      const { id, ...body } = quote;

      return requestJson<Quote>(`/quote/${id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["quotes-list"] });
    },
  });

  watch(
    () => quotesQuery.data.value,
    (result?: QuoteListOutput) => {
      quotes.value = ((result as { data?: Quote[] } | undefined)?.data ??
        []) as Quote[];
    },
    { immediate: true },
  );

  const getSeverity = (
    value: string,
  ):
    | "secondary"
    | "success"
    | "info"
    | "warn"
    | "danger"
    | "contrast"
    | undefined => {
    switch (value) {
      case "En Progreso":
        return "info";
      case "Aprobada":
        return "contrast";
      case "Alta":
        return "success";
      case "Normal":
        return "warn";
      case "Baja":
        return "danger";
      default:
        return undefined;
    }
  };

  const getAuthorImage = async (author: string) => {
    if (!author) return null;

    if (authorImages.value.has(author)) {
      return authorImages.value.get(author) ?? null;
    }

    try {
      const imageUrl = await fetchAuthorImage(author);
      authorImages.value.set(author, imageUrl);
      return imageUrl;
    } catch (error) {
      console.error(`Error fetching image for ${author}:`, error);
      authorImages.value.set(author, null);
      return null;
    }
  };

  const getQuotesByAuthor = (author: string) => {
    return quotes.value.filter((q) => q.author === author).length;
  };

  const getTotalByAuthor = (author: string) => {
    return quotes.value
      .filter((q) => q.author === author)
      .reduce((sum, q) => {
        const price = new BigNumber(q.totalPrice || 0);
        let multiplier = new BigNumber(1);

        switch (q.currency) {
          case "USD":
            multiplier = new BigNumber(4000);
            break;
          case "EUR":
            multiplier = new BigNumber(4500);
            break;
          case "COP":
          default:
            multiplier = new BigNumber(1);
            break;
        }

        return sum.plus(price.multipliedBy(multiplier));
      }, new BigNumber(0))
      .toFixed(2);
  };

  const getSuccessByAuthor = (author: string) => {
    const authorQuotes = quotes.value.filter((q) => q.author === author);
    const authorTotalQuotes = new BigNumber(authorQuotes.length);
    const authorTotalOrders = new BigNumber(
      authorQuotes.filter((q) => q.order).length,
    );

    return authorTotalQuotes.isZero()
      ? "0.00"
      : authorTotalOrders.dividedBy(authorTotalQuotes).times(100).toFixed(2);
  };

  async function getQuotes(searchParam?: string) {
    if (typeof searchParam === "string") {
      debouncedSearch.value = searchParam;
    }

    try {
      const result = await quotesQuery.refetch();
      quotes.value = ((result.data as { data?: Quote[] } | undefined)?.data ??
        []) as Quote[];

      // Fetch author images
      for (const quote of quotes.value) {
        if (!authorImages.value.has(quote.author)) {
          authorImages.value.set(quote.author, null); // Placeholder for loading state
          void getAuthorImage(quote.author); // Call async function without awaiting
        }
      }
    } catch (error) {
      console.error(error);
    }
  }

  const updateQuote = async (event: { newData: Quote }) => {
    const { newData } = event;

    const index = quotes.value.findIndex((q) => q.id === newData.id);
    if (index !== -1) {
      const currentQuote = quotes.value[index];
      if (!currentQuote) return;

      const prevData = structuredClone(currentQuote);
      quotes.value.splice(index, 1, newData);

      try {
        await updateQuoteMutation.mutateAsync(
          normalizeQuoteUpdateInput(newData),
        );
        await getQuotes(debouncedSearch.value);
        toast.add({
          severity: "success",
          summary: "Actualizado",
          detail: "Los datos se actualizaron correctamente",
          life: 3000,
        });
      } catch (error) {
        console.error("Error al actualizar:", error);
        errors.value.push(error);
        toast.add({
          severity: "error",
          summary: "Error",
          detail: "Error al actualizar los datos, se revirtió el cambio",
          life: 3000,
        });

        quotes.value.splice(index, 1, prevData);
      }
    }
  };

  const openItemsDialog = (quote: Quote | null) => {
    selectedQuote.value = quote;
    dialogVisible.value = true;
  };

  const onCellEditComplete = (event: {
    newValue: unknown;
    field: string;
    data: QuoteItem;
  }) => {
    const { newValue, field, data: item } = event;
    if (newValue !== undefined) {
      (item as Record<string, unknown>)[field] = newValue;

      const quote = quotes.value.find((q) => q.items.includes(item));
      if (quote) {
        quote.totalPrice = quote.items.reduce(
          (acc, currentItem) =>
            acc + currentItem.quantity * Number(currentItem.price || 0),
          0,
        );
      }
    }
  };

  onMounted(() => {
    void getQuotes();
  });

  let debounceTimeout: ReturnType<typeof setTimeout>;
  watch(search, () => {
    clearTimeout(debounceTimeout);
    debounceTimeout = setTimeout(() => {
      void getQuotes(search.value);
    }, 1500);
  });

  return {
    quotes,
    search,
    errors,
    editingRows,
    expandedRows,
    updateQuote,
    getSeverity,
    openItemsDialog,
    onCellEditComplete,
    dialogVisible,
    selectedQuote,
    getAuthorImage,
    getQuotesByAuthor,
    getSuccessByAuthor,
    getTotalByAuthor,
    authorImages,
  };
}

type EditableQuoteResponse = Quote & {
  author?: string | { id?: number; name?: string | null } | null;
};

export function useCreateQuote(quoteId?: string) {
  const { user } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const queryClient = useQueryClient();
  const isEditMode = computed(() => Boolean(quoteId));
  const isLoadingQuote = ref(false);

  const currencies = [
    { label: "USD", value: "USD" },
    { label: "EUR", value: "EUR" },
    { label: "COP", value: "COP" },
  ];

  const approvedByOptions = [
    {
      label: "Technical Management (JOSE GUILLERMO MORA)",
      value: ApprovedBy.technicalManagement,
    },
    {
      label: "General Management (CLAUDIA MILENA ROMÁN)",
      value: ApprovedBy.generalManagement,
    },
  ];

  const form = ref({
    author: user.value?.name ?? "",
    createdAt: null as Date | null,
    currency: null as string | null,
    approvedBy: null as string | null,
    client: {
      companyName: "",
      id: undefined as number | undefined,
    },
    items: [
      {
        quantity: null as number | null,
        price: null as number | null,
        category: undefined as string | undefined,
        product: {
          description: "",
          unit: null as string | null,
          id: undefined as number | undefined,
        },
      },
    ],
  });

  function resetDynamicInputs() {
    categoryInputs.value = form.value.items.map((item) => item.category ?? "");
  }

  function populateFormFromQuote(quote: EditableQuoteResponse) {
    const authorValue = quote.author as
      | string
      | { name?: string | null }
      | null
      | undefined;
    const authorName =
      typeof authorValue === "string"
        ? authorValue
        : authorValue &&
            typeof authorValue === "object" &&
            typeof authorValue.name === "string"
          ? authorValue.name
          : (user.value?.name ?? "");

    form.value = {
      author: authorName,
      createdAt: quote.createdAt ? new Date(quote.createdAt) : null,
      currency: quote.currency,
      approvedBy: quote.approvedBy ?? null,
      client: {
        companyName: quote.client?.companyName ?? "",
        id: quote.client?.id,
      },
      items: quote.items.map((item) => ({
        quantity: item.quantity,
        price: item.price ? Number(item.price) : null,
        category: item.category || undefined,
        product: {
          description: item.product.description,
          unit: item.product.unit,
          id:
            typeof item.product.id === "number"
              ? item.product.id
              : Number(item.product.id),
        },
      })),
    };

    clientLocked.value = Boolean(quote.client?.id);
    clientInput.value = form.value.client.companyName;
    resetDynamicInputs();
  }

  const errors = ref<
    Record<string, unknown> & { itemsFields?: Record<string, string>[] }
  >({});

  watch(
    () => user.value?.name,
    (authorName) => {
      if (authorName) {
        form.value.author = authorName;
      }
    },
    { immediate: true },
  );

  function validateForm() {
    const err: Record<string, unknown> & {
      itemsFields: Record<string, string>[];
    } = {
      itemsFields: [],
    };

    if (!form.value.createdAt) err.createdAt = "Creation date is required.";
    if (!form.value.currency) err.currency = "Currency is required.";
    if (!form.value.approvedBy) err.approvedBy = "Approver is required.";
    if (!form.value.client.companyName)
      err.companyName = "The client is required.";
    if (!form.value.items.length) err.items = "At least one item is required.";

    form.value.items.forEach((item, idx) => {
      const itemErr: Record<string, string> = {};
      if (!item.quantity || item.quantity <= 0)
        itemErr.quantity = "Quantity is required (>0).";
      if (!item.product.description)
        itemErr.description = "Description is required.";
      if (!item.product.unit) itemErr.unit = "Unit is required.";
      err.itemsFields[idx] = itemErr;
    });

    errors.value = err;

    return (
      Object.keys(err).filter((key) => key !== "itemsFields").length === 0 &&
      err.itemsFields.every((itemErr) => Object.keys(itemErr).length === 0)
    );
  }

  const isFormValid = computed(() => validateForm());

  function addItemToCategory(category: string) {
    form.value.items.push({
      quantity: null,
      price: null,
      category: category === "No category" ? undefined : category,
      product: {
        description: "",
        unit: null,
        id: undefined,
      },
    });
  }

  function removeItem(idx: number) {
    if (form.value.items.length > 1) {
      form.value.items.splice(idx, 1);
    }
  }

  const categoryInputs = ref<string[]>([]);
  const categoryTimeouts = ref<
    Array<ReturnType<typeof setTimeout> | undefined>
  >([]);

  watch(
    () => form.value.items.length,
    (newLen) => {
      while (categoryInputs.value.length < newLen)
        categoryInputs.value.push("");
      while (categoryInputs.value.length > newLen) categoryInputs.value.pop();

      form.value.items.forEach((item, idx) => {
        if (!categoryInputs.value[idx])
          categoryInputs.value[idx] = item.category || "";
      });
    },
    { immediate: true },
  );

  function onCategoryInput(val: string, idx: number) {
    if (!form.value.items[idx]) return;

    categoryInputs.value[idx] = val;
    clearTimeout(categoryTimeouts.value[idx]);
    categoryTimeouts.value[idx] = setTimeout(() => {
      if (form.value.items[idx]) {
        form.value.items[idx].category = val.trim() || undefined;
      }
    }, 1000);
  }

  function onCategoryBlur(idx: number) {
    const item = form.value.items[idx];
    const categoryInput = categoryInputs.value[idx];
    if (!item || categoryInput === undefined) return;

    clearTimeout(categoryTimeouts.value[idx]);
    item.category = categoryInput.trim() || undefined;
  }

  const getCategories = computed(() => {
    const categories = form.value.items.map(
      (item) => item.category?.trim() || "No category",
    );
    return Array.from(new Set(categories));
  });

  const clientInput = ref("");
  const clientSuggestions = ref<QuoteClient[]>([]);
  const showClientDropdown = ref(false);
  const clientLoading = ref(false);
  const clientLocked = ref(false);
  const clientSearchTerm = ref("");
  const clientSearchTimeout = ref<ReturnType<typeof setTimeout> | null>(null);

  const clientSuggestionsQuery = useQuery(
    computed(() => {
      return orpc.client.suggestions.queryOptions({
        input: { companyName: clientSearchTerm.value },
        queryKey: [orpc.client.suggestions.key],
        enabled: false,
      });
    }),
  );

  watch(
    () => clientSuggestionsQuery.data.value,
    (result) => {
      clientSuggestions.value = (result ?? []) as QuoteClient[];
    },
    { immediate: true },
  );

  watch(
    () => form.value.client.companyName,
    (val) => {
      clientInput.value = val;
    },
    { immediate: true },
  );

  function onClientInput(e: Event) {
    const target = e.target as HTMLInputElement;
    const val = target.value;
    clientInput.value = val;
    form.value.client.companyName = val;
    form.value.client.id = undefined;
    clientLocked.value = false;

    clearTimeout(clientSearchTimeout.value ?? undefined);

    if (!val || val.length < 2) {
      clientSuggestions.value = [];
      showClientDropdown.value = false;
      clientLoading.value = false;
      return;
    }

    clientLoading.value = true;
    clientSearchTimeout.value = setTimeout(async () => {
      try {
        clientSearchTerm.value = val;
        await clientSuggestionsQuery.refetch();
        showClientDropdown.value = true;
      } catch {
        clientSuggestions.value = [];
        showClientDropdown.value = true;
      } finally {
        clientLoading.value = false;
      }
    }, 1000);
  }

  function selectClientSuggestion(suggestion: QuoteClient) {
    form.value.client.companyName = suggestion.companyName;
    form.value.client.id = suggestion.id;
    clientInput.value = suggestion.companyName;
    showClientDropdown.value = false;
    clientLocked.value = true;
  }

  function cancelClientSelection() {
    form.value.client.id = undefined;
    clientLocked.value = false;
  }

  function onClientFocus() {
    if (clientSuggestions.value.length > 0) showClientDropdown.value = true;
  }

  function onClientBlur() {
    setTimeout(() => {
      showClientDropdown.value = false;
    }, 200);
  }

  const PRODUCT_PAGE_SIZE = 10;
  const showProductModal = ref(false);
  const productSearchInput = ref("");
  const productSearchResults = ref<Product[]>([]);
  const productSearchLoading = ref(false);
  const productSearchPage = ref(1);
  const productSearchTotal = ref(0);
  const selectedProductIdx = ref<number | null>(null);
  const createProductForm = ref({ description: "", unit: "" });
  const createProductLoading = ref(false);
  const createProductError = ref<string | null>(null);

  async function searchProduct(page = 1) {
    productSearchLoading.value = true;

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PRODUCT_PAGE_SIZE),
      });
      const search = productSearchInput.value.trim();

      if (search) {
        params.set("search", search);
      }

      const result = await requestJson<ProductListOutput>(
        `/product?${params.toString()}`,
      );

      productSearchPage.value = result.page;
      productSearchTotal.value = result.total;
      productSearchResults.value = result.data;

      if (!createProductForm.value.description.trim()) {
        createProductForm.value.description = search;
      }
    } catch {
      productSearchResults.value = [];
      productSearchTotal.value = 0;
    } finally {
      productSearchLoading.value = false;
    }
  }

  function openProductModal(idx: number) {
    const item = form.value.items[idx];

    selectedProductIdx.value = idx;
    productSearchInput.value = item?.product.description?.trim() ?? "";
    productSearchResults.value = [];
    productSearchPage.value = 1;
    productSearchTotal.value = 0;
    createProductForm.value = {
      description: item?.product.description?.trim() ?? "",
      unit: item?.product.unit?.trim() ?? "",
    };
    createProductError.value = null;
    showProductModal.value = true;

    void searchProduct(1);
  }

  function selectProductSuggestionInModal(suggestion: Product) {
    if (selectedProductIdx.value === null) return;

    const item = form.value.items[selectedProductIdx.value];
    if (!item) return;

    item.product.description = suggestion.description;
    item.product.unit = suggestion.unit;
    item.product.id = suggestion.id;

    showProductModal.value = false;
  }

  async function createProductFromModal() {
    const description = createProductForm.value.description.trim();
    const unit = createProductForm.value.unit.trim();

    if (!description || !unit) {
      createProductError.value =
        "Description and unit are required to create a product.";
      return;
    }

    createProductLoading.value = true;
    createProductError.value = null;

    try {
      const product = await requestJson<Product>("/product", {
        method: "POST",
        body: JSON.stringify({ description, unit }),
      });

      selectProductSuggestionInModal(product);
    } catch (error) {
      createProductError.value = getErrorMessage(error);
    } finally {
      createProductLoading.value = false;
    }
  }

  function onProductModalPageChange(event: { page: number }) {
    void searchProduct(event.page + 1);
  }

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

  const createQuoteMutation = useMutation({
    mutationFn: async (payload: CreateQuoteInput) => {
      return requestJson<{ id: string; status: string }>("/quote", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["quotes-list"] });
    },
  });

  const updateQuoteByIdMutation = useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateQuoteInput;
    }) => {
      return requestJson<Quote>(`/quote/${id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["quotes-list"] });
    },
  });

  async function loadQuote() {
    if (!quoteId) return;

    isLoadingQuote.value = true;
    try {
      const quote = await requestJson<EditableQuoteResponse>(
        `/quote/${quoteId}`,
      );
      populateFormFromQuote(quote);
    } catch (error) {
      toast.add({
        severity: "error",
        summary: "Error loading quote",
        detail: getErrorMessage(error),
        life: 3000,
      });
      router.push("/quotes");
    } finally {
      isLoadingQuote.value = false;
    }
  }

  onMounted(() => {
    void loadQuote();
  });

  async function submitForm() {
    if (!validateForm()) return;

    const payload = {
      createdAt: toOptionalDateString(form.value.createdAt),
      currency: form.value.currency as CreateQuoteInput["currency"],
      approvedBy: form.value.approvedBy as CreateQuoteInput["approvedBy"],
      client: normalizeClient(form.value.client)!,
      items: normalizeItems(
        form.value.items.map((item) => ({
          quantity: item.quantity ?? 0,
          price: item.price ?? undefined,
          category: item.category,
          product: {
            description: item.product.description,
            unit: item.product.unit ?? "",
            id: item.product.id,
          },
        })),
      )!,
    };

    try {
      const data = quoteId
        ? await updateQuoteByIdMutation.mutateAsync({
            id: quoteId,
            payload: { id: quoteId, ...payload } as UpdateQuoteInput,
          })
        : await createQuoteMutation.mutateAsync(payload as CreateQuoteInput);

      toast.add({
        severity: "success",
        summary: quoteId ? "Cotizacion actualizada" : "Cotizacion creada",
        detail: quoteId
          ? `La cotizacion ${data.id} se actualizo correctamente.`
          : `La cotizacion ${data.id} se ha generado de manera exitosa. Con el estado "${data.status}"`,
        life: 3000,
      });

      router.push("/quotes");
    } catch (error) {
      console.error(error);
      toast.add({
        severity: "error",
        summary: quoteId
          ? "Error al actualizar la cotizacion"
          : "Error al crear una cotizacion",
        detail: getErrorMessage(error),
        life: 3000,
      });
    }
  }

  return {
    form,
    currencies,
    approvedByOptions,
    isEditMode,
    isLoadingQuote,
    errors,
    isFormValid,
    addItemToCategory,
    removeItem,
    categoryInputs,
    onCategoryInput,
    onCategoryBlur,
    getCategories,
    clientInput,
    clientSuggestions,
    showClientDropdown,
    clientLoading,
    clientLocked,
    onClientInput,
    selectClientSuggestion,
    cancelClientSelection,
    onClientFocus,
    onClientBlur,
    showProductModal,
    productSearchInput,
    productSearchResults,
    productSearchLoading,
    productSearchPage,
    productSearchTotal,
    searchProduct,
    openProductModal,
    selectProductSuggestionInModal,
    createProductForm,
    createProductLoading,
    createProductError,
    createProductFromModal,
    onProductModalPageChange,
    formatCurrency,
    getCategorySubtotal,
    totalGeneral,
    submitForm,
  };
}
