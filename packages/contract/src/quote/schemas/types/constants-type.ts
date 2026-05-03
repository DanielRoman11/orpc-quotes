import z from "zod/v4";

export const CalculationTypeSchema = z.enum(["percentage", "fixed"]);
export type CalculationType = z.infer<typeof CalculationTypeSchema>;

export const CurrencySchema = z.enum(["COP", "USD", "EUR"]);
export type Currency = z.infer<typeof CurrencySchema>;

export const QuotePrioritySchema = z.enum([
  "low",
  "medium",
  "high",
  "urgent",
  "critical",
]);
export type QuotePriority = z.infer<typeof QuotePrioritySchema>;

export const QuoteStatusSchema = z.enum([
  "draft",
  "under_review",
  "sent",
  "viewed",
  "in_negotiation",
  "approved",
  "rejected",
  "expired",
  "cancelled",
]);
export const QuoteStatusLabelSchema = z.enum([
  "Draft",
  "Under review",
  "Sent",
  "Views",
  "In negotiation",
  "Approved",
  "Rejected",
  "Expired",
  "Cancelled",
]);
export type QuoteStatus = z.infer<typeof QuoteStatusSchema>;

export const AttachmentTypeSchema = z.enum(["upload", "link"]);
export type AttachmentType = z.infer<typeof AttachmentTypeSchema>;

type UploadFileStream = {
  pipe: (...args: unknown[]) => unknown;
};
const isStreamLike = (value: unknown): value is UploadFileStream => {
  return (
    value !== null &&
    typeof value === "object" &&
    "pipe" in value &&
    typeof (value as { pipe?: unknown }).pipe === "function"
  );
};
export const UploadFileSchema = z.object({
  fileStream: z.custom<UploadFileStream>(isStreamLike, {
    message: "Expected a stream-like object",
  }),
  fileName: z.string().min(1),
  mimeType: z.string().min(1).optional(),
});
export type UploadFile = z.infer<typeof UploadFileSchema>;
