import { ProductSchema } from "../../product/schemas/index.ts";
import { UserSchema } from "../../user/index.ts";

import z from "zod/v4";
import "@orpc/zod/zod4";
import { ClientSchema, CreateClientInputSchema } from "../../client/index.ts";

export const CurrencySchema = z.enum(["COP", "USD", "EUR"]);
export type Currency = z.infer<typeof CurrencySchema>;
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
export type QuoteStatus = z.infer<typeof QuoteStatusSchema>;
const DateInputSchema = z.iso.date().or(z.iso.datetime());
export const ApprovedBySchema = z.enum([
  "JOSE GUILLERMO MORA PINILLA",
  "CLAUDIA MILENA ROMÁN HENAO",
]);
export type ApprovedBy = z.infer<typeof ApprovedBySchema>;

export const PrioritySchema = z.enum([
  "low",
  "medium",
  "high",
  "urgent",
  "critical",
]);
export type Priority = z.infer<typeof PrioritySchema>;

export const ProductInputSchema = z.object({
  id: z.number().positive().optional(),
  description: z.string().min(5),
  unit: z.string().min(1).max(20),
});

export const QuoteItemInputSchema = z.object({
  quantity: z.number().positive(),
  category: z.string().min(2).max(255).optional(),
  annotations: z.string().optional(),
  price: z.number().positive().optional(),
  product: ProductInputSchema,
});

export const CreateQuoteInputSchema = z.object({
  expireDate: DateInputSchema.optional(),
  deliveryDate: DateInputSchema.optional(),
  annotations: z.string().min(3).max(250).optional(),
  currency: CurrencySchema,
  status: QuoteStatusSchema.optional(),
  approvedBy: ApprovedBySchema.optional(),

  items: z.array(QuoteItemInputSchema).min(1),
  client: CreateClientInputSchema,
  createdAt: DateInputSchema.optional(),
});
export type CreateQuoteInput = z.infer<typeof CreateQuoteInputSchema>;

export const UpdateQuoteInputSchema = CreateQuoteInputSchema.partial().extend({
  id: z.string().min(1),
});
export type UpdateQuoteInput = z.infer<typeof UpdateQuoteInputSchema>;

export const FindAllQuotesInputSchema = z.object({
  search: z.string().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10),
  distribute: z.coerce.boolean().optional().default(false),
});
export type FindAllQuotesInput = z.infer<typeof FindAllQuotesInputSchema>;

export const FindQuoteInputSchema = z.object({
  id: z.string().min(1),
  relations: z
    .object({
      client: z.boolean().optional().default(false),
      author: z.boolean().optional().default(false),
      attachments: z.boolean().optional().default(false),
    })
    .optional(),
});
export type FindQuoteInput = z.infer<typeof FindQuoteInputSchema>;

export const AttachmentTypeSchema = z.enum(["upload", "link"]);
export type AttachmentType = z.infer<typeof AttachmentTypeSchema>;

export const AttachmentMetadataSchema = z.object({
  fileId: z.string().min(1).nullable(),
  url: z.string().min(1).nullable(),
  name: z.string().min(1).nullish(),
  mimeType: z.string().min(1).nullish(),
  size: z.number().int().nonnegative().nullable(),
  createdAt: DateInputSchema,
  updatedAt: DateInputSchema,
});
export type AttachmentMetadata = z.infer<typeof AttachmentMetadataSchema>;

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

export const AttachmentSchema = z.object({
  id: z.string().uuid(),
  type: AttachmentTypeSchema,
  category: z.string().min(1),
  name: z.string().min(1),
  link: z.string().min(1),
  metadata: AttachmentMetadataSchema,
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  deletedAt: z.coerce.date().nullish(),
  quote: z
    .object({
      id: z.string().min(1),
    })
    .optional(),
});
export type Attachment = z.infer<typeof AttachmentSchema>;

const AttachmentInputBaseSchema = z.object({
  id: z.string().min(1),
  category: z.string().min(1),
});

export const UploadAttachmentInputSchema = AttachmentInputBaseSchema.extend({
  file: z.file(),
  metadata: AttachmentMetadataSchema,
});

export const ManualLinkAttachmentInputSchema = AttachmentInputBaseSchema.extend(
  {
    link: z.string().min(1),
    metadata: AttachmentMetadataSchema,
  },
);

export type UploadAttachmentInput = z.infer<typeof UploadAttachmentInputSchema>;
export type ManualLinkAttachmentInput = z.infer<
  typeof ManualLinkAttachmentInputSchema
>;

export const AbstractQuoteItemSchema = z.object({
  id: z.number(),
  quantity: z.number(),
  price: z.string().nullish(),
  category: z.string(),
  annotations: z.string().nullish(),
});

export const QuoteItemSchema = AbstractQuoteItemSchema.extend({
  product: ProductSchema,
});
export type QuoteItem = z.infer<typeof QuoteItemSchema>;

export const AbstractQuoteSchema = z.object({
  id: z.string(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  expireDate: z.coerce.date(),
  deliveryDate: z.coerce.date().nullish(),
  author: z.string(),
  annotations: z.string().nullish(),
  totalPrice: z.number(),
  priority: PrioritySchema,
  currency: CurrencySchema,
  status: QuoteStatusSchema,
  approvedBy: ApprovedBySchema.nullish(),
});

export const QuoteSchema = AbstractQuoteSchema.extend({
  items: z.array(QuoteItemSchema),
  author: z.lazy(() => UserSchema).optional(),
  attachments: z.array(AttachmentSchema).optional(),
  client: z.lazy(() => ClientSchema),
});
export type Quote = z.infer<typeof QuoteSchema>;
