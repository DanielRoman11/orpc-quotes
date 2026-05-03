import type { Attachment, Quote } from "@repo/contract";

export const ATTACHMENT_CATEGORY_PRESETS = [
  {
    label: "Quote",
    value: "quote",
    description: "Quote docs, proposals, and revisions",
  },
  {
    label: "Invoice",
    value: "invoice",
    description: "Invoices and payment-facing records",
  },
  {
    label: "Other",
    value: "other",
    description: "Use a custom category for anything else",
  },
] as const;

export type AttachmentCategoryPreset =
  (typeof ATTACHMENT_CATEGORY_PRESETS)[number]["value"];

export type AttachmentDraftMode = "upload" | "link";
export type AttachmentWorkflowStage = "entry" | "save";
export type AttachmentLifecycleStatus =
  | "idle"
  | "uploading"
  | "saved"
  | "failed";

export type QuoteAttachmentDraft = {
  mode: AttachmentDraftMode;
  categoryPreset: AttachmentCategoryPreset;
  customCategory: string;
  link: string;
  file: File | null;
  metadataName: string;
  metadataMimeType: string;
};

export type QuoteAttachmentSubmission = {
  status: AttachmentLifecycleStatus;
  attachment: Attachment | null;
  errorMessage: string | null;
};

export type QuoteAttachmentDetail = Quote;

export type QuoteAttachmentDraftPatch = Partial<QuoteAttachmentDraft>;
