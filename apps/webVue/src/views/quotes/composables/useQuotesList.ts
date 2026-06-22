import { computed, onMounted, ref, watch, type Ref } from "vue";
import { useMutation, useQuery } from "@tanstack/vue-query";
import { toast } from "vue-sonner";
import { orpc } from "@/lib/orpc";
import { api } from "@/lib/http";
import { getErrorMessage } from "@/utils/common";
import {
  QuotePriorityEntity,
  QuoteStatusLabelEntity,
  QuoteStatusEntity,
  type QuoteListOutput,
} from "@repo/contract";
import { useQuoteAttachments } from "./useQuoteAttachments";

export function useQuotesList() {
  const quotes = ref<QuoteListOutput["data"]>([]);
  const total = ref<QuoteListOutput["total"]>(0);
  const page = ref<QuoteListOutput["page"]>(1);
  const limit = ref<QuoteListOutput["limit"]>(10);
  const loading = ref(false);
  const search = ref("");
  const statusFilter = ref("all");
  const priorityFilter = ref("all");

  const isDetailsOpen = ref(false);
  const isDeleteDialogOpen = ref(false);
  const quoteToDelete = ref<string | null>(null);
  const attachmentWorkflow = useQuoteAttachments();

  let searchTimeout: ReturnType<typeof setTimeout> | null = null;

  const quoteListQuery = useQuery(
    computed(() =>
      orpc.quote.list.queryOptions({
        input: {
          page: page.value,
          limit: limit.value,
          search: search.value,
          distribute: false,
        },
        queryKey: [orpc.client.list.key, search.value],
        enabled: false,
      }),
    ),
  );

  const quoteDeleteMutatation = useMutation(
    orpc.quote.remove.mutationOptions({
      onSuccess: async () => {
        toast.success("Quote deleted successfully");
        const response = (await quoteListQuery.refetch()).data;
        if (response?.data) quotes.value = response.data;
      },
    }),
  );

  function onPageChange(delta: number) {
    page.value = page.value + delta;
  }

  async function showDetails(quote: QuoteListOutput["data"][number]) {
    await attachmentWorkflow.loadQuote(quote.id);
    isDetailsOpen.value = true;
  }

  function closeDetails() {
    attachmentWorkflow.clearQuote();
    isDetailsOpen.value = false;
  }

  function openDeleteDialog(id: string) {
    quoteToDelete.value = id;
    isDeleteDialogOpen.value = true;
  }

  async function confirmDelete() {
    if (!quoteToDelete.value) return;
    try {
      await quoteDeleteMutatation.mutateAsync({ id: quoteToDelete.value });
      const response = (await quoteListQuery.refetch()).data;
      if (response?.data) quotes.value = response.data;
    } catch (error) {
      toast.error(getErrorMessage(error), {
        description: "Failed to delete the quote. Please try again.",
      });
    } finally {
      isDeleteDialogOpen.value = false;
      quoteToDelete.value = null;
    }
  }

  const filteredQuotes = computed(() => {
    return quotes.value.filter((q) => {
      const statusMatch =
        statusFilter.value === "all" ||
        !statusFilter.value ||
        q.status === statusFilter.value;
      const priorityMatch =
        priorityFilter.value === "all" ||
        !priorityFilter.value ||
        q.priority === priorityFilter.value;
      return statusMatch && priorityMatch;
    });
  });

  const totalRevenue = computed(() => {
    return filteredQuotes.value.reduce(
      (sum, quote) => sum + Number(quote.totalPrice || 0),
      0,
    );
  });

  const approvedQuotes = computed(() => {
    return filteredQuotes.value.filter((quote) => quote.status === "approved")
      .length;
  });

  const visibleItems = computed(() => {
    return filteredQuotes.value.reduce(
      (sum, quote) => sum + quote.items.length,
      0,
    );
  });

  const dialogTitle = computed(() => {
    if (attachmentWorkflow.quote.value) {
      return `Quote ${attachmentWorkflow.quote.value.id}`;
    }
    return "Quote detail";
  });

  const statusOptions = QuoteStatusEntity.options.map((option, i) => {
    return {
      label: QuoteStatusLabelEntity.options[i] as string,
      value: option,
    };
  });
  const priorityOptions = QuotePriorityEntity.options.map((option) => {
    return {
      label: option,
      value: option,
    };
  });

  onMounted(async () => {
    const response = (await quoteListQuery.refetch()).data;
    if (response) {
      quotes.value = response.data;
      total.value = response.total;
    }
  });

  watch([search, page, limit], () => {
    console.log(search.value);
    if (searchTimeout) clearTimeout(searchTimeout);

    searchTimeout = setTimeout(async () => {
      const response = (await quoteListQuery.refetch()).data;
      if (response) quotes.value = response.data;
    }, 350);
  });

  return {
    quotes,
    total,
    page,
    limit,
    loading,
    search,
    statusFilter,
    priorityFilter,
    isDetailsOpen,
    isDeleteDialogOpen,
    quoteToDelete,
    attachmentWorkflow,
    onPageChange,
    showDetails,
    closeDetails,
    openDeleteDialog,
    confirmDelete,
    filteredQuotes,
    totalRevenue,
    approvedQuotes,
    visibleItems,
    dialogTitle,
    statusOptions,
    priorityOptions,
  };
}
