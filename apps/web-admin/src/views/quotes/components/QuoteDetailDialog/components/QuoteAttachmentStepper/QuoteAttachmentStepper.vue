<script setup lang="ts">
import "../../../QuoteAttachmentsWorkflow/QuoteAttachmentsWorkflow.css";

import type {
  QuoteAttachmentDraft,
  QuoteAttachmentDraftPatch,
  QuoteAttachmentSubmission,
  AttachmentCategoryPreset,
  AttachmentWorkflowStage,
} from "../../../../types/quote-attachments";
import { ATTACHMENT_CATEGORY_PRESETS } from "../../../../types/quote-attachments";
import {
  getAttachmentCategoryLabel,
  getAttachmentDisplayName,
} from "../../../../composables/useQuoteAttachments";

const props = defineProps<{
  visible: boolean;
  draft: QuoteAttachmentDraft;
  stage: AttachmentWorkflowStage;
  submission: QuoteAttachmentSubmission;
  quoteId: string | null;
  isSubmitting: boolean;
  canSubmit: boolean;
}>();

const emit = defineEmits<{
  open: [];
  close: [];
  restart: [];
  submit: [];
  patchDraft: [patch: QuoteAttachmentDraftPatch];
}>();

function updateDraft(patch: QuoteAttachmentDraftPatch) {
  emit("patchDraft", patch);
}

function updatePreset(value: AttachmentCategoryPreset) {
  updateDraft({ categoryPreset: value });
}

function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0] ?? null;

  updateDraft({
    file,
    metadataName: file?.name ?? props.draft.metadataName,
    metadataMimeType: file?.type ?? props.draft.metadataMimeType,
  });
}
</script>

<template>
  <section class="quote-attachments space-y-6">
    <div
      v-if="!visible"
      class="p-6 rounded-2xl bg-surface border border-white/10 flex items-center justify-between"
    >
      <div>
        <h3 class="text-white font-medium mb-1">Add attachment</h3>
        <p class="text-muted text-xs">
          Start a guided two-step flow for a file upload or a manual link.
        </p>
      </div>
      <button
        @click="emit('open')"
        class="bg-white text-black px-4 py-2 rounded-full text-xs font-medium transition-transform active:scale-95 hover:bg-white/90 flex items-center gap-2"
      >
        <i class="pi pi-plus text-[10px]" />
        Add attachment
      </button>
    </div>

    <div
      v-else
      class="p-6 rounded-2xl bg-surface border border-white/10 space-y-8"
    >
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-white font-medium mb-1">Attachment workflow</h3>
          <p class="text-muted text-xs">
            Quote {{ quoteId ?? "detail" }} keeps this flow inside the same
            dialog.
          </p>
        </div>
        <button
          @click="emit('close')"
          class="text-muted hover:text-white text-xs transition-colors flex items-center gap-1"
        >
          <i class="pi pi-times" />
          Close flow
        </button>
      </div>

      <div class="flex gap-4">
        <div
          class="flex-1 p-4 rounded-xl border transition-colors"
          :class="
            stage === 'entry'
              ? 'bg-primary/10 border-primary/30 text-white'
              : stage === 'save'
                ? 'bg-green-500/10 border-green-500/30 text-white'
                : 'bg-white/5 border-white/10 text-muted'
          "
        >
          <div
            class="text-[10px] font-bold uppercase tracking-widest mb-2 opacity-60"
          >
            Step 1
          </div>
          <div class="font-medium mb-1">Entry</div>
          <p class="text-xs opacity-70">
            Choose upload or link, then set category and naming metadata.
          </p>
        </div>

        <div
          class="flex-1 p-4 rounded-xl border transition-colors"
          :class="
            stage === 'save'
              ? 'bg-primary/10 border-primary/30 text-white'
              : submission.status === 'saved'
                ? 'bg-green-500/10 border-green-500/30 text-white'
                : 'bg-white/5 border-white/10 text-muted'
          "
        >
          <div
            class="text-[10px] font-bold uppercase tracking-widest mb-2 opacity-60"
          >
            Step 2
          </div>
          <div class="font-medium mb-1">Save</div>
          <p class="text-xs opacity-70">
            The workflow surfaces uploading, saved, and failed states in place.
          </p>
        </div>
      </div>

      <div v-if="stage === 'entry'" class="space-y-6">
        <div class="space-y-2">
          <span class="text-muted text-xs font-medium block"
            >Attachment type</span
          >
          <div class="flex gap-2">
            <button
              @click="updateDraft({ mode: 'upload', link: '' })"
              :class="
                draft.mode === 'upload'
                  ? 'bg-white text-black'
                  : 'bg-white/5 text-white border border-white/10 hover:bg-white/10'
              "
              class="px-4 py-2 rounded-full text-xs font-medium transition-all"
            >
              Upload file
            </button>
            <button
              @click="
                updateDraft({ mode: 'link', file: null, metadataMimeType: '' })
              "
              :class="
                draft.mode === 'link'
                  ? 'bg-white text-black'
                  : 'bg-white/5 text-white border border-white/10 hover:bg-white/10'
              "
              class="px-4 py-2 rounded-full text-xs font-medium transition-all"
            >
              Manual link
            </button>
          </div>
        </div>

        <div class="space-y-2">
          <span class="text-muted text-xs font-medium block"
            >Category presets</span
          >
          <div class="flex flex-wrap gap-2">
            <button
              v-for="preset in ATTACHMENT_CATEGORY_PRESETS"
              :key="preset.value"
              @click="updatePreset(preset.value)"
              :class="
                draft.categoryPreset === preset.value
                  ? 'bg-primary text-white'
                  : 'bg-white/5 text-muted border border-white/10 hover:bg-white/10'
              "
              class="px-3 py-1 rounded-full text-xs transition-all"
            >
              {{ preset.label }}
            </button>
          </div>
          <p class="text-muted text-[10px] italic">
            {{
              ATTACHMENT_CATEGORY_PRESETS.find(
                (preset) => preset.value === draft.categoryPreset,
              )?.description
            }}
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="space-y-1">
            <span class="text-muted text-xs font-medium block"
              >Custom category</span
            >
            <input
              :value="draft.customCategory"
              type="text"
              class="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary transition-colors"
              placeholder="Add a custom label when needed"
              @input="
                updateDraft({
                  customCategory: ($event.target as HTMLInputElement).value,
                })
              "
            />
          </div>
          <div class="space-y-1">
            <span class="text-muted text-xs font-medium block"
              >Display name</span
            >
            <input
              :value="draft.metadataName"
              type="text"
              class="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary transition-colors"
              placeholder="Optional name shown on the saved card"
              @input="
                updateDraft({
                  metadataName: ($event.target as HTMLInputElement).value,
                })
              "
            />
          </div>
        </div>

        <div v-if="draft.mode === 'link'" class="space-y-1">
          <span class="text-muted text-xs font-medium block">Stored link</span>
          <input
            :value="draft.link"
            type="text"
            class="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary transition-colors"
            placeholder="https://drive.google.com/..."
            @input="
              updateDraft({ link: ($event.target as HTMLInputElement).value })
            "
          />
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="space-y-1">
            <span class="text-muted text-xs font-medium block"
              >File upload</span
            >
            <input
              type="file"
              class="w-full text-xs text-muted file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-white file:text-black hover:file:bg-white/90 cursor-pointer"
              @change="onFileChange"
            />
          </div>
          <div class="space-y-1">
            <span class="text-muted text-xs font-medium block">Mime type</span>
            <input
              :value="draft.metadataMimeType"
              type="text"
              class="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary transition-colors"
              placeholder="Optional mime override"
              @input="
                updateDraft({
                  metadataMimeType: ($event.target as HTMLInputElement).value,
                })
              "
            />
          </div>
        </div>

        <div class="flex justify-end gap-3 pt-4">
          <button
            @click="emit('close')"
            class="px-4 py-2 rounded-full text-xs font-medium text-white bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
          >
            Cancel
          </button>
          <button
            @click="emit('submit')"
            :disabled="!canSubmit"
            class="px-4 py-2 rounded-full text-xs font-medium text-black bg-white hover:bg-white/90 transition-transform active:scale-95 disabled:opacity-50 flex items-center gap-2"
          >
            Save attachment
            <i class="pi pi-arrow-right text-[10px]" />
          </button>
        </div>
      </div>

      <div
        v-else
        class="p-8 rounded-2xl border text-center space-y-6"
        :class="
          submission.status === 'saved'
            ? 'bg-green-500/10 border-green-500/30'
            : submission.status === 'failed'
              ? 'bg-red-500/10 border-red-500/30'
              : 'bg-white/5 border-white/10'
        "
      >
        <div class="flex flex-col items-center gap-4">
          <div
            class="px-3 py-1 rounded-full bg-white/10 text-white text-[10px] font-bold uppercase tracking-widest"
          >
            {{ submission.status }}
          </div>
          <div class="text-white text-xl font-medium">
            <template v-if="submission.status === 'uploading'"
              >Saving attachment</template
            >
            <template v-else-if="submission.status === 'saved'"
              >Attachment saved</template
            >
            <template v-else-if="submission.status === 'failed'"
              >Save failed</template
            >
            <template v-else>Ready to save</template>
          </div>
        </div>

        <p v-if="submission.status === 'uploading'" class="text-muted text-sm">
          The request is in flight. Stay in this dialog while the workflow
          finishes.
        </p>

        <template
          v-else-if="submission.status === 'saved' && submission.attachment"
        >
          <p class="text-muted text-sm">
            {{ getAttachmentDisplayName(submission.attachment) }} was saved
            under {{ getAttachmentCategoryLabel(submission.attachment) }}.
          </p>
          <input
            :value="submission.attachment.link"
            readonly
            class="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-xs text-muted text-center"
            aria-label="Saved attachment URL"
          />
        </template>

        <p
          v-else-if="submission.status === 'failed'"
          class="text-red-400 text-sm"
        >
          {{ submission.errorMessage ?? "Unable to save attachment" }}
        </p>

        <div class="flex justify-center gap-3 pt-4">
          <button
            v-if="submission.status !== 'uploading'"
            @click="emit('restart')"
            class="px-4 py-2 rounded-full text-xs font-medium text-white bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
          >
            Start another
          </button>
          <button
            v-if="submission.status === 'saved'"
            @click="emit('close')"
            class="px-4 py-2 rounded-full text-xs font-medium text-black bg-white hover:bg-white/90 transition-transform active:scale-95"
          >
            Close flow
          </button>
          <button
            v-if="submission.status === 'failed'"
            @click="emit('restart')"
            class="px-4 py-2 rounded-full text-xs font-medium text-white bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
          >
            Back to form
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
