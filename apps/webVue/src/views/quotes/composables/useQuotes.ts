import { client, orpc } from "@/lib/orpc";
import { useAuth } from "@/stores/auth";
import { normalizeQuoteUpdateInput } from "@/utils/common";
import type { InferClientOutputs } from "@orpc/client";
import { type Quote, type QuoteItem } from "@repo/contract";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import BigNumber from "bignumber.js";
import { computed, onMounted, ref, watch } from "vue";
import { toast } from "vue-sonner";

type ClientOutputs = InferClientOutputs<typeof client>;
type QuoteListOutput = ClientOutputs["quote"]["list"];

export default function useQuotes() {
  const { getAuthorImage: fetchAuthorImage } = useAuth();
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

  const quotesQuery = useQuery(
    computed(() =>
      orpc.quote.list.queryOptions({
        input: {
          page: 1,
          limit: 20,
          search: debouncedSearch.value,
          distribute: true,
        },
        queryKey: ["quotes-list", debouncedSearch.value],
        enabled: false,
      }),
    ),
  );

  const updateQuoteMutation = useMutation(
    orpc.quote.update.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: ["quotes-list"] });
      },
    }),
  );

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
    return quotes.value.filter((q) => q.author?.name === author).length;
  };

  const getTotalByAuthor = (author: string) => {
    return quotes.value
      .filter((q) => q.author?.name === author)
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
    const authorQuotes = quotes.value.filter((q) => q.author?.name === author);
    const authorTotalQuotes = new BigNumber(authorQuotes.length);

    return authorTotalQuotes.isZero()
      ? "0.00"
      : authorTotalQuotes.dividedBy(authorTotalQuotes).times(100).toFixed(2);
  };

  async function getQuotes(searchParam?: string) {
    if (typeof searchParam === "string") {
      debouncedSearch.value = searchParam;
    }

    try {
      const result = await quotesQuery.refetch();
      quotes.value = ((result.data as { data?: Quote[] } | undefined)?.data ??
        []) as Quote[];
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
      } catch (error) {
        console.error("Error al actualizar:", error);
        errors.value.push(error);
        toast.error("Error al actualizar los datos, se revirtió el cambio");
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
