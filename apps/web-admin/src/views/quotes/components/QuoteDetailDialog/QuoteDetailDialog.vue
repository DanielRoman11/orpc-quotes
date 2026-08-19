<script setup lang="ts">
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import QuoteAttachmentsPanel from "./components/QuoteAttachmentsPanel/QuoteAttachmentsPanel.vue";
import QuoteAttachmentStepper from "./components/QuoteAttachmentStepper/QuoteAttachmentStepper.vue";

interface Props {
  isOpen: boolean;
  title: string;
  workflow: any; // Using any for brevity, should be typed based on useQuoteAttachments
}

const props = defineProps<Props>();
const emit = defineEmits(["close"]);

function formatMoney(
  value: number | string | null | undefined,
  currency: string,
) {
  return Number(value || 0).toLocaleString("es-CO", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  });
}

function getClientName(client: any) {
  if (client && typeof client === "object" && "companyName" in client) {
    return client.companyName;
  }
  return "No client";
}

function getQuoteAuthorName(quote: any) {
  return quote.author?.name || quote.author || "Unknown";
}
</script>

<template>
  <Dialog :open="isOpen" @update:open="emit('close')">
    <DialogContent class="quotes-view__modal-content">
      <DialogHeader>
        <DialogTitle class="text-white text-2xl">{{ title }}</DialogTitle>
      </DialogHeader>
      <div class="py-6 flex flex-col gap-6">
        <div
          v-if="workflow.isLoadingQuote.value"
          class="text-center py-12 text-muted"
        >
          Loading quote detail and attachments...
        </div>
        <div
          v-else-if="workflow.quoteError.value"
          class="text-center py-12 text-red-400"
        >
          {{ workflow.quoteError.value }}
        </div>
        <template v-else-if="workflow.quote.value">
          <QuoteAttachmentsPanel
            :attachments="workflow.attachments.value"
            :is-loading="workflow.isLoadingQuote.value"
            :error-message="workflow.quoteError.value"
          />
          <QuoteAttachmentStepper
            :visible="workflow.isAddFlowOpen.value"
            :draft="workflow.draft"
            :stage="workflow.workflowStage.value"
            :submission="workflow.submission.value"
            :quote-id="workflow.quoteId.value"
            :is-submitting="workflow.isSubmitting.value"
            :can-submit="workflow.canSubmit.value"
            @open="workflow.openAddFlow"
            @close="workflow.closeAddFlow"
            @restart="workflow.openAddFlow"
            @submit="workflow.submitAttachment"
            @patch-draft="workflow.patchDraft"
          />
          <div class="quotes-view__summary-card">
            <div class="quotes-view__summary-grid">
              <div class="quotes-view__summary-item">
                <div class="quotes-view__summary-label">Client</div>
                <div class="quotes-view__summary-value">
                  {{ getClientName(workflow.quote.value.client) }}
                </div>
              </div>
              <div class="quotes-view__summary-item">
                <div class="quotes-view__summary-label">Author</div>
                <div class="quotes-view__summary-value">
                  {{ getQuoteAuthorName(workflow.quote.value) }}
                </div>
              </div>
              <div class="quotes-view__summary-item">
                <div class="quotes-view__summary-label">Status</div>
                <div class="quotes-view__summary-value">
                  {{ workflow.quote.value.status }}
                </div>
              </div>
              <div class="quotes-view__summary-item">
                <div class="quotes-view__summary-label">Total</div>
                <div class="quotes-view__summary-value">
                  {{
                    formatMoney(
                      workflow.quote.value.totalPrice,
                      workflow.quote.value.currency,
                    )
                  }}
                </div>
              </div>
            </div>
          </div>
          <div class="quotes-view__detail-table-wrapper">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead class="quotes-view__detail-th">Category</TableHead>
                  <TableHead class="quotes-view__detail-th"
                    >Description</TableHead
                  >
                  <TableHead class="quotes-view__detail-th">Qty</TableHead>
                  <TableHead class="quotes-view__detail-th">Price</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow
                  v-for="item in workflow.quote.value.items"
                  :key="item.id"
                  class="quotes-view__detail-tr"
                >
                  <TableCell
                    class="quotes-view__detail-td quotes-view__detail-category"
                  >
                    {{ item.category }}
                  </TableCell>
                  <TableCell class="quotes-view__detail-td">
                    <div class="quotes-view__detail-desc-wrap">
                      <span class="quotes-view__detail-desc">{{
                        item.product.description
                      }}</span>
                      <span class="quotes-view__detail-unit">{{
                        item.product.unit
                      }}</span>
                    </div>
                  </TableCell>
                  <TableCell
                    class="quotes-view__detail-td quotes-view__detail-qty"
                  >
                    {{ item.quantity }}
                  </TableCell>
                  <TableCell
                    class="quotes-view__detail-td quotes-view__detail-price"
                  >
                    {{ formatMoney(item.price, workflow.quote.value.currency) }}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </template>
      </div>
    </DialogContent>
  </Dialog>
</template>
