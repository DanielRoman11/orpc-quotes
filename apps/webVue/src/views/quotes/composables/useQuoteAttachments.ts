import { getStoredAccessToken } from "@/lib/auth-session";
import { getApiUrl } from "@/lib/http";
import { client } from "@/lib/orpc";
import type { Attachment, Quote } from "@repo/contract";
import { computed, reactive, ref } from "vue";
import type {
  QuoteAttachmentDraft,
  QuoteAttachmentDraftPatch,
  QuoteAttachmentSubmission,
  AttachmentCategoryPreset,
  AttachmentWorkflowStage,
} from "../types/quote-attachments";

function createDraft(): QuoteAttachmentDraft {
  return {
    mode: "upload",
    categoryPreset: "quote",
    customCategory: "",
    link: "",
    file: null,
    metadataName: "",
    metadataMimeType: "",
  };
}

function createSubmission(): QuoteAttachmentSubmission {
  return {
    status: "idle",
    attachment: null,
    errorMessage: null,
  };
}

function getErrorMessage(
  error: unknown,
  fallback = "Unable to save attachment",
) {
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

function resolveCategory(categoryPreset: AttachmentCategoryPreset) {
  return categoryPreset;
}

function buildMetadata(draft: QuoteAttachmentDraft) {
  return {
    name: draft.metadataName.trim() || undefined,
    mimeType: draft.metadataMimeType.trim() || undefined,
  };
}

export function getAttachmentDisplayName(attachment: Attachment) {
  return attachment.metadata.name ?? "file";
}

export function getAttachmentCategoryLabel(attachment: Attachment) {
  return attachment.customCategory ?? attachment.category;
}

export function getQuoteAuthorName(quote: Quote) {
  if (typeof quote.author === "string") return quote.author;
  return quote.author?.name ?? "Unknown";
}

export function useQuoteAttachments() {
  const quoteId = ref<string | null>(null);
  const quote = ref<Quote | null>(null);
  const isLoadingQuote = ref(false);
  const quoteError = ref<string | null>(null);
  const isAddFlowOpen = ref(false);
  const workflowStage = ref<AttachmentWorkflowStage>("entry");
  const draft = reactive(createDraft());
  const submission = ref(createSubmission());

  const attachments = computed(() => quote.value?.attachments ?? []);
  const isSubmitting = computed(() => submission.value.status === "uploading");
  const canSubmit = computed(() => {
    const hasCategory =
      draft.categoryPreset !== "other" ||
      draft.customCategory.trim().length > 0;

    if (!hasCategory || !quoteId.value || isSubmitting.value) return false;

    if (draft.mode === "upload") return Boolean(draft.file);
    return draft.link.trim().length > 0;
  });

  function resetDraft() {
    Object.assign(draft, createDraft());
  }

  function resetSubmission() {
    submission.value = createSubmission();
  }

  function patchDraft(patch: QuoteAttachmentDraftPatch) {
    Object.assign(draft, patch);
  }

  async function loadQuote(
    id: string,
    options?: { preserveSubmission?: boolean },
  ) {
    quoteId.value = id;
    isLoadingQuote.value = true;
    quoteError.value = null;

    if (!options?.preserveSubmission) {
      resetSubmission();
    }

    try {
      quote.value = (await client.quote.find({
        id,
        relations: {
          client: true,
          author: true,
          attachments: true,
        },
      })) as Quote;
    } catch (error) {
      quote.value = null;
      quoteError.value = getErrorMessage(error, "Unable to load quote details");
    } finally {
      isLoadingQuote.value = false;
    }
  }

  function clearQuote() {
    quoteId.value = null;
    quote.value = null;
    quoteError.value = null;
    isLoadingQuote.value = false;
    closeAddFlow();
  }

  function openAddFlow() {
    isAddFlowOpen.value = true;
    workflowStage.value = "entry";
    resetDraft();
    resetSubmission();
  }

  function closeAddFlow() {
    isAddFlowOpen.value = false;
    workflowStage.value = "entry";
    resetDraft();
    resetSubmission();
  }

  async function submitManualLinkAttachment(id: string) {
    return client.quote.manualLinkAttachment({
      id,
      category: resolveCategory(draft.categoryPreset),
      customCategory: draft.customCategory.trim() || undefined,
      link: draft.link.trim(),
      metadata: buildMetadata(draft),
    });
  }

  async function submitUploadAttachment(id: string) {
    const accessToken = getStoredAccessToken();
    const formData = new FormData();

    formData.append("id", id);
    formData.append("category", resolveCategory(draft.categoryPreset));

    if (draft.customCategory.trim()) {
      formData.append("customCategory", draft.customCategory.trim());
    }

    formData.append("metadata", JSON.stringify(buildMetadata(draft)));

    if (draft.file) {
      formData.append("file", draft.file);
    }

    const response = await fetch(getApiUrl(`/quote/${id}/attachments/upload`), {
      method: "POST",
      headers: accessToken
        ? { Authorization: `Bearer ${accessToken}` }
        : undefined,
      body: formData,
    });

    const data = (await response.json().catch(() => undefined)) as
      | Attachment
      | undefined;

    if (!response.ok) {
      throw data ?? new Error(`Request failed with status ${response.status}`);
    }

    return data as Attachment;
  }

  async function submitAttachment() {
    if (!quoteId.value || !canSubmit.value) return;

    workflowStage.value = "save";
    submission.value = {
      status: "uploading",
      attachment: null,
      errorMessage: null,
    };

    try {
      const savedAttachment =
        draft.mode === "upload"
          ? await submitUploadAttachment(quoteId.value)
          : await submitManualLinkAttachment(quoteId.value);

      submission.value = {
        status: "saved",
        attachment: savedAttachment,
        errorMessage: null,
      };

      await loadQuote(quoteId.value, { preserveSubmission: true });
    } catch (error) {
      submission.value = {
        status: "failed",
        attachment: null,
        errorMessage: getErrorMessage(error),
      };
    }
  }

  return {
    quoteId,
    quote,
    attachments,
    draft,
    submission,
    workflowStage,
    isLoadingQuote,
    quoteError,
    isAddFlowOpen,
    isSubmitting,
    canSubmit,
    loadQuote,
    clearQuote,
    openAddFlow,
    closeAddFlow,
    patchDraft,
    submitAttachment,
  };
}
