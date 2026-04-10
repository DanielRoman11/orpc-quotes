<script setup lang="ts">
import './QuoteAttachmentsWorkflow.css'

import Button from 'primevue/button'
import type { Attachment } from '@repo/contract'
import {
  getAttachmentCategoryLabel,
  getAttachmentDisplayName,
} from '../composables/useQuoteAttachments'

defineProps<{
  attachments: Attachment[]
  isLoading: boolean
  errorMessage: string | null
}>()
</script>

<template>
  <section class="quote-attachments">
    <div class="quote-attachments__header">
      <div>
        <h3 class="quote-attachments__title">Attachments</h3>
        <p class="quote-attachments__copy">
          Saved quote files and links stay visible here before the add flow.
        </p>
      </div>
      <p class="quote-attachments__meta">
        Open a record directly or copy the visible URL with native selection.
      </p>
    </div>

    <div v-if="isLoading" class="quote-attachments__state">
      <div class="quote-attachments__stage-title">Loading attachments</div>
      <p class="quote-attachments__status-copy">
        The quote detail payload is still loading its attachment records.
      </p>
    </div>

    <div
      v-else-if="errorMessage"
      class="quote-attachments__state quote-attachments__result--failed"
    >
      <div class="quote-attachments__stage-title">Unable to load attachments</div>
      <p class="quote-attachments__error">{{ errorMessage }}</p>
    </div>

    <div v-else-if="attachments.length === 0" class="quote-attachments__state">
      <div class="quote-attachments__stage-title">No attachments yet</div>
      <p class="quote-attachments__status-copy">
        This quote has no saved files or manual links yet. Use the add flow below to create the
        first one.
      </p>
    </div>

    <div v-else class="quote-attachments__grid">
      <article
        v-for="attachment in attachments"
        :key="attachment.id"
        class="quote-attachments__card"
      >
        <div class="quote-attachments__card-header">
          <div>
            <div class="quote-attachments__pill">
              {{ getAttachmentCategoryLabel(attachment) }}
            </div>
            <h4 class="quote-attachments__card-title">
              {{ getAttachmentDisplayName(attachment) }}
            </h4>
            <p class="quote-attachments__supporting-copy">
              {{ attachment.type === 'upload' ? 'Uploaded file' : 'Manual link' }}
            </p>
          </div>

          <div class="quote-attachments__card-actions">
            <a :href="attachment.link" target="_blank" rel="noopener noreferrer">
              <Button label="Open" icon="pi pi-external-link" size="small" />
            </a>
          </div>
        </div>

        <input
          :value="attachment.link"
          readonly
          class="quote-attachments__url"
          aria-label="Attachment URL"
        />

        <p class="quote-attachments__url-note">
          URL stays visible so staff can copy it directly if needed.
        </p>
      </article>
    </div>
  </section>
</template>
