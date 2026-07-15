import z from "zod/v4";
import { ClientEntity } from "../client/entities.js";
import { UserEntity } from "../user/entities.js";
import { ProductEntity } from "../product/entities.js";

export const CalculationTypeEntity = z.enum(["percentage", "fixed"]);

export const CurrencyEntity = z.enum(["COP", "USD", "EUR"]);

export const QuotePriorityEntity = z.enum([
  "low",
  "medium",
  "high",
  "urgent",
  "critical",
]);

export const QuoteStatusEntity = z.enum([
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

export const QuoteStatusLabelEntity = z.enum([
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

export const AttachmentTypeEntity = z.enum(["upload", "link"]);

export const DateSchema = z
  .union([z.iso.date(), z.iso.datetime(), z.date()])
  .nullable();

export const AttachmentMetadataEntity = z.object({
  fileId: z.string().min(1).nullable(),
  url: z.string().min(1).nullable(),
  name: z.string().min(1).nullish(),
  mimeType: z.string().min(1).nullish(),
  size: z.number().int().nonnegative().nullable(),
  createdAt: DateSchema,
  updatedAt: DateSchema,
});

export const AttachmentEntity = z.object({
  id: z.uuid(),
  type: AttachmentTypeEntity,
  category: z.string().min(1),
  name: z.string().min(1),
  link: z.string().min(1),
  metadata: AttachmentMetadataEntity,
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  quote: z.object({ id: z.string() }).nullable(),
});

export const AdjustmentEntity = z.object({
  id: z.string(),
  name: z.string(),
  type: z.string(),
  calculationType: CalculationTypeEntity,
  value: z.union([z.number(), z.string().transform(Number)]),
  amount: z.union([z.number(), z.string().transform(Number)]).nullish(),
  order: z.coerce.number(),
  description: z.string().nullish(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const QuoteItemEntity = z.object({
  id: z.number(),
  quantity: z.number(),
  price: z.string().nullish(),
  category: z.string(),
  annotations: z.string().nullish(),
  product: ProductEntity,
});

export const QuoteEntity = z.object({
  id: z.string(),
  companyId: z.number().int().default(1),
  expireDate: z.coerce.date().nullish(),
  deliveryDate: z.coerce.date().nullish(),
  annotations: z.string().nullish(),
  observations: z.string().nullish(),
  paymentType: z.string().nullish(),
  deliverySite: z.string().nullish(),
  totalPrice: z.coerce.number(),
  priority: QuotePriorityEntity,
  currency: CurrencyEntity,
  status: QuoteStatusEntity,
  approvedAt: z.coerce.date().nullish(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  approvedBy: z.lazy(() => UserEntity).nullish(),
  items: z.lazy(() => z.array(QuoteItemEntity)).nullish(),
  attachments: z.lazy(() => z.array(AttachmentEntity)).nullish(),
  client: z.lazy(() => ClientEntity).nullish(),
  adjustments: z.lazy(() => z.array(AdjustmentEntity)).nullish(),
  author: z.lazy(() => UserEntity).nullish(),
});

export type CalculationTypeEntity = z.infer<typeof CalculationTypeEntity>;
export type CurrencyEntity = z.infer<typeof CurrencyEntity>;
export type QuotePriorityEntity = z.infer<typeof QuotePriorityEntity>;
export type QuoteStatusEntity = z.infer<typeof QuoteStatusEntity>;
export type QuoteStatusLabelEntity = z.infer<typeof QuoteStatusLabelEntity>;
export type AttachmentMetadataEntity = z.infer<typeof AttachmentMetadataEntity>;
export type AttachmentTypeEntity = z.infer<typeof AttachmentTypeEntity>;
export type AttachmentEntity = z.infer<typeof AttachmentEntity>;
export type AdjustmentEntity = z.infer<typeof AdjustmentEntity>;
export type QuoteItemEntity = z.infer<typeof QuoteItemEntity>;
export type QuoteEntity = z.infer<typeof QuoteEntity>;
