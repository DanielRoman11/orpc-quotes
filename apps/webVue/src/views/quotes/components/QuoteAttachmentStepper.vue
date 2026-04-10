<script setup lang="ts">
import './QuoteAttachmentsWorkflow.css'

import Button from 'primevue/button'
import type {
  QuoteAttachmentDraft,
  QuoteAttachmentDraftPatch,
  QuoteAttachmentSubmission,
  AttachmentCategoryPreset,
  AttachmentWorkflowStage,
} from '../types/quote-attachments'
import { ATTACHMENT_CATEGORY_PRESETS } from '../types/quote-attachments'
import {
  getAttachmentCategoryLabel,
  getAttachmentDisplayName,
} from '../composables/useQuoteAttachments'

const props = defineProps<{
  visible: boolean
  draft: QuoteAttachmentDraft
  stage: AttachmentWorkflowStage
  submission: QuoteAttachmentSubmission
  quoteId: string | null
  isSubmitting: boolean
  canSubmit: boolean
}>()

const emit = defineEmits<{
  open: []
  close: []
  restart: []
  submit: []
  patchDraft: [patch: QuoteAttachmentDraftPatch]
}>()

function updateDraft(patch: QuoteAttachmentDraftPatch) {
  emit('patchDraft', patch)
}

function updatePreset(value: AttachmentCategoryPreset) {
  updateDraft({ categoryPreset: value })
}

function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0] ?? null

  updateDraft({
    file,
    metadataName: file?.name ?? props.draft.metadataName,
    metadataMimeType: file?.type ?? props.draft.metadataMimeType,
  })
}
</script>

<template>
  <section class="quote-attachments">
    <div v-if="!visible" class="quote-attachments__stepper">
      <div class="quote-attachments__stepper-header">
        <div>
          <h3 class="quote-attachments__title">Add attachment</h3>
          <p class="quote-attachments__copy">
            Start a guided two-step flow for a file upload or a manual link.
          </p>
        </div>

        <Button label="Add attachment" icon="pi pi-plus" size="small" @click="emit('open')" />
      </div>
    </div>

    <div v-else class="quote-attachments__stepper">
      <div class="quote-attachments__stepper-header">
        <div>
          <h3 class="quote-attachments__title">Attachment workflow</h3>
          <p class="quote-attachments__copy">
            Quote {{ quoteId ?? 'detail' }} keeps this flow inside the same dialog.
          </p>
        </div>

        <Button label="Close flow" icon="pi pi-times" text size="small" @click="emit('close')" />
      </div>

      <div class="quote-attachments__steps">
        <div
          class="quote-attachments__stage"
          :class="{
            'quote-attachments__stage--active': stage === 'entry',
            'quote-attachments__stage--done': stage === 'save',
          }"
        >
          <div class="quote-attachments__stage-pill">Step 1</div>
          <div class="quote-attachments__stage-title">Entry</div>
          <p class="quote-attachments__status-copy">
            Choose upload or link, then set category and naming metadata.
          </p>
        </div>

        <div
          class="quote-attachments__stage"
          :class="{
            'quote-attachments__stage--active': stage === 'save',
            'quote-attachments__stage--done': submission.status === 'saved',
          }"
        >
          <div class="quote-attachments__stage-pill">Step 2</div>
          <div class="quote-attachments__stage-title">Save</div>
          <p class="quote-attachments__status-copy">
            The workflow surfaces uploading, saved, and failed states in place.
          </p>
        </div>
      </div>

      <div v-if="stage === 'entry'" class="quote-attachments__form">
        <div class="quote-attachments__field">
          <span class="quote-attachments__label">Attachment type</span>
          <div class="quote-attachments__mode-toggle">
            <Button
              label="Upload file"
              :severity="draft.mode === 'upload' ? undefined : 'secondary'"
              :outlined="draft.mode !== 'upload'"
              size="small"
              @click="updateDraft({ mode: 'upload', link: '' })"
            />
            <Button
              label="Manual link"
              :severity="draft.mode === 'link' ? undefined : 'secondary'"
              :outlined="draft.mode !== 'link'"
              size="small"
              @click="updateDraft({ mode: 'link', file: null, metadataMimeType: '' })"
            />
          </div>
        </div>

        <div class="quote-attachments__field">
          <span class="quote-attachments__label">Category presets</span>
          <div class="quote-attachments__category-pills">
            <Button
              v-for="preset in ATTACHMENT_CATEGORY_PRESETS"
              :key="preset.value"
              :label="preset.label"
              :severity="draft.categoryPreset === preset.value ? undefined : 'secondary'"
              :outlined="draft.categoryPreset !== preset.value"
              size="small"
              @click="updatePreset(preset.value)"
            />
          </div>
          <p class="quote-attachments__supporting-copy">
            {{
              ATTACHMENT_CATEGORY_PRESETS.find((preset) => preset.value === draft.categoryPreset)
                ?.description
            }}
          </p>
        </div>

        <div class="quote-attachments__row">
          <label class="quote-attachments__field">
            <span class="quote-attachments__label">Custom category</span>
            <input
              :value="draft.customCategory"
              class="quote-attachments__text-input"
              placeholder="Add a custom label when needed"
              @input="updateDraft({ customCategory: ($event.target as HTMLInputElement).value })"
            />
          </label>

          <label class="quote-attachments__field">
            <span class="quote-attachments__label">Display name</span>
            <input
              :value="draft.metadataName"
              class="quote-attachments__text-input"
              placeholder="Optional name shown on the saved card"
              @input="updateDraft({ metadataName: ($event.target as HTMLInputElement).value })"
            />
          </label>
        </div>

        <div v-if="draft.mode === 'link'" class="quote-attachments__field">
          <span class="quote-attachments__label">Stored link</span>
          <input
            :value="draft.link"
            class="quote-attachments__text-input"
            placeholder="https://drive.google.com/..."
            @input="updateDraft({ link: ($event.target as HTMLInputElement).value })"
          />
        </div>

        <div v-else class="quote-attachments__row">
          <label class="quote-attachments__field">
            <span class="quote-attachments__label">File upload</span>
            <input type="file" class="quote-attachments__file-input" @change="onFileChange" />
          </label>

          <label class="quote-attachments__field">
            <span class="quote-attachments__label">Mime type</span>
            <input
              :value="draft.metadataMimeType"
              class="quote-attachments__text-input"
              placeholder="Optional mime override"
              @input="updateDraft({ metadataMimeType: ($event.target as HTMLInputElement).value })"
            />
          </label>
        </div>

        <div class="quote-attachments__stepper-actions">
          <Button
            label="Cancel"
            severity="secondary"
            outlined
            size="small"
            @click="emit('close')"
          />
          <Button
            label="Save attachment"
            icon="pi pi-arrow-right"
            size="small"
            :disabled="!canSubmit"
            @click="emit('submit')"
          />
        </div>
      </div>

      <div
        v-else
        class="quote-attachments__result"
        :class="{
          'quote-attachments__result--saved': submission.status === 'saved',
          'quote-attachments__result--failed': submission.status === 'failed',
        }"
      >
        <div class="quote-attachments__result-header">
          <div>
            <div class="quote-attachments__stage-pill">{{ submission.status }}</div>
            <div class="quote-attachments__result-title">
              <template v-if="submission.status === 'uploading'">Saving attachment</template>
              <template v-else-if="submission.status === 'saved'">Attachment saved</template>
              <template v-else-if="submission.status === 'failed'">Save failed</template>
              <template v-else>Ready to save</template>
            </div>
          </div>
        </div>

        <p v-if="submission.status === 'uploading'" class="quote-attachments__status-copy">
          The request is in flight. Stay in this dialog while the workflow finishes.
        </p>

        <template v-else-if="submission.status === 'saved' && submission.attachment">
          <p class="quote-attachments__status-copy">
            {{ getAttachmentDisplayName(submission.attachment) }} was saved under
            {{ getAttachmentCategoryLabel(submission.attachment) }}.
          </p>
          <input
            :value="submission.attachment.link"
            readonly
            class="quote-attachments__url"
            aria-label="Saved attachment URL"
          />
        </template>

        <p v-else-if="submission.status === 'failed'" class="quote-attachments__error">
          {{ submission.errorMessage ?? 'Unable to save attachment' }}
        </p>

        <div class="quote-attachments__result-actions">
          <Button
            v-if="submission.status !== 'uploading'"
            label="Start another"
            severity="secondary"
            outlined
            size="small"
            @click="emit('restart')"
          />
          <Button
            v-if="submission.status === 'saved'"
            label="Close flow"
            size="small"
            @click="emit('close')"
          />
          <Button
            v-if="submission.status === 'failed'"
            label="Back to form"
            size="small"
            @click="emit('restart')"
          />
        </div>
      </div>
    </div>
  </section>
</template>
