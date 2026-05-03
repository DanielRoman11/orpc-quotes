<script setup lang="ts">
import "../../../QuoteAttachmentsWorkflow/QuoteAttachmentsWorkflow.css";

import type { Attachment } from "@repo/contract";
import {
  getAttachmentCategoryLabel,
  getAttachmentDisplayName,
} from "../../../../composables/useQuoteAttachments";

defineProps<{
  attachments: Attachment[];
  isLoading: boolean;
  errorMessage: string | null;
}>();
</script>

<template>
  <section class="quote-attachments space-y-6">
    <div class="flex items-start justify-between">
      <div>
        <h3 class="text-white text-lg font-medium mb-1">Attachments</h3>
        <p class="text-muted text-xs">
          Saved quote files and links stay visible here before the add flow.
        </p>
      </div>
      <p class="text-muted text-[10px] text-right max-w-[200px]">
        Open a record directly or copy the visible URL with native selection.
      </p>
    </div>

    <div v-if="isLoading" class="p-12 text-center space-y-2">
      <i class="pi pi-spin pi-spinner text-primary text-2xl" />
      <div class="text-white font-medium">Loading attachments</div>
      <p class="text-muted text-xs">
        The quote detail payload is still loading its attachment records.
      </p>
    </div>

    <div
      v-else-if="errorMessage"
      class="p-12 text-center space-y-2 rounded-2xl bg-red-500/10 border border-red-500/20"
    >
      <i class="pi pi-exclamation-circle text-red-400 text-2xl" />
      <div class="text-red-400 font-medium">Unable to load attachments</div>
      <p class="text-red-400/70 text-xs">{{ errorMessage }}</p>
    </div>

    <div
      v-else-if="attachments.length === 0"
      class="p-12 text-center space-y-2 rounded-2xl bg-white/5 border border-white/10"
    >
      <i class="pi pi-folder-open text-muted text-2xl" />
      <div class="text-white font-medium">No attachments yet</div>
      <p class="text-muted text-xs max-w-xs mx-auto">
        This quote has no saved files or manual links yet. Use the add flow
        below to create the first one.
      </p>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <article
        v-for="attachment in attachments"
        :key="attachment.id"
        class="p-4 rounded-xl bg-surface border border-white/10 blue-ring group hover:border-primary/50 transition-colors"
      >
        <div class="flex items-start justify-between mb-4">
          <div>
            <div
              class="px-2 py-0.5 rounded-full bg-white/10 text-muted text-[10px] font-medium border border-white/10 mb-2 inline-block"
            >
              {{ getAttachmentCategoryLabel(attachment) }}
            </div>
            <h4 class="text-white font-medium text-sm">
              {{ getAttachmentDisplayName(attachment) }}
            </h4>
            <p class="text-muted text-xs">
              {{
                attachment.type === "upload" ? "Uploaded file" : "Manual link"
              }}
            </p>
          </div>

          <a
            :href="attachment.link"
            target="_blank"
            rel="noopener noreferrer"
            class="p-2 rounded-full bg-white text-black hover:bg-white/90 transition-transform active:scale-95"
            title="Open attachment"
          >
            <i class="pi pi-external-link text-xs" />
          </a>
        </div>

        <input
          :value="attachment.link"
          readonly
          class="w-full bg-black/20 border border-white/5 rounded-lg px-3 py-2 text-[10px] text-muted font-mono text-center"
          aria-label="Attachment URL"
        />
        <p class="text-center text-[10px] text-muted mt-2">
          URL stays visible so staff can copy it directly if needed.
        </p>
      </article>
    </div>
  </section>
</template>
