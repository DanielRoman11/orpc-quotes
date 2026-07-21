<script setup lang="ts">
import "./QuotesListView.css";

import { useRouter } from "vue-router";
import { useQuotesList } from "./composables/useQuotesList";

import { Button } from "@/components/ui/button";
import { Plus } from "lucide-vue-next";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import QuotesHeader from "@/views/quotes/components/QuotesHeader/QuotesHeader.vue";
import QuotesStats from "@/views/quotes/components/QuotesStats/QuotesStats.vue";
import QuotesTable from "@/views/quotes/components/QuotesTable/QuotesTable.vue";
import QuotesPagination from "@/views/quotes/components/QuotesPagination/QuotesPagination.vue";
import QuoteDetailDialog from "@/views/quotes/components/QuoteDetailDialog/QuoteDetailDialog.vue";

const router = useRouter();
const {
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
} = useQuotesList();

function goToCreate() {
  void router.push("/quotes/create");
}
</script>

<template>
  <section class="quotes-view">
    <QuotesHeader
      v-model:search="search"
      v-model:statusFilter="statusFilter"
      v-model:priorityFilter="priorityFilter"
      :status-options="statusOptions"
      :priority-options="priorityOptions"
    />

    <QuotesStats
      :quotes-count="quotes.length"
      :total-records="total"
      :approved-count="approvedQuotes"
      :visible-items-count="visibleItems"
      :total-revenue="totalRevenue.toLocaleString('es-CO')"
    />

    <div class="flex flex-col gap-6">
      <div class="quotes-view__toolbar">
        <div class="quotes-view__toolbar-info">
          <h2 class="quotes-view__toolbar-title">Recent quotes</h2>
          <p class="quotes-view__toolbar-copy">
            A compact operational view for sales and approvals.
          </p>
        </div>
        <Button @click="goToCreate" class="quotes-view__btn-primary" size="lg">
          <Plus class="w-4 h-4 mr-2" />
          New quote
        </Button>
      </div>

      <QuotesTable
        :quotes="quotes"
        :loading="loading"
        @edit="(id) => router.push(`/quotes/edit/${id}`)"
        @view="showDetails"
        @delete="openDeleteDialog"
      />

      <QuotesPagination
        :page="page"
        :total-pages="Math.ceil(total / limit)"
        @page-change="onPageChange"
      />
    </div>

    <QuoteDetailDialog
      :is-open="isDetailsOpen"
      :title="dialogTitle"
      :workflow="attachmentWorkflow"
      @close="closeDetails"
    />

    <Dialog
      :open="isDeleteDialogOpen"
      @update:open="isDeleteDialogOpen = $event"
    >
      <DialogContent class="bg-surface border-white/10 text-white max-w-md">
        <DialogHeader>
          <DialogTitle>Delete Quote</DialogTitle>
          <DialogDescription class="text-muted">
            Are you sure you want to delete quote {{ quoteToDelete }}? This
            action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter class="flex gap-2 justify-end">
          <Button variant="ghost" @click="isDeleteDialogOpen = false">
            Cancel
          </Button>
          <Button variant="destructive" @click="confirmDelete"> Delete </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </section>
</template>
