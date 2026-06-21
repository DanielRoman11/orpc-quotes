import z from "zod/v4";
import { ClientEntity } from "../client/entities.js";
import { UserEntity } from "../user/entities.js";
import { ProductEntity } from "../product/entities.js";

export const CalculationTypeEntity = z.enum(["percentage", "fixed"]);

export const CurrencyEntity = z.enum(["COP", "USD", "EUR"]);

export const QuotePriorityEntity = z.enum(["low", "medium", "high", "urgent", "critical"]);

export const QuoteStatusEntity = z.enum([
  "draft", "under_review", "sent", "viewed", "in_negotiation",
  "approved", "rejected", "expired", "cancelled",
]);

export const QuoteStatusLabelEntity = z.enum([
  "Draft", "Under review", "Sent", "Views", "In negotiation",
  "Approved", "Rejected", "Expired", "Cancelled",
]);

export const AttachmentTypeEntity = z.enum(["upload", "link"]);

export const DateSchema = z.union([z.iso.date(), z.iso.datetime(), z.date()]).nullable();

export const AttachmentMetadataEntity = z.object({
  fileId:    z.string().min(1).nullable(),
  url:       z.string().min(1).nullable(),
  name:      z.string().min(1).nullish(),
  mimeType:  z.string().min(1).nullish(),
  size:      z.number().int().nonnegative().nullable(),
  createdAt: DateSchema,
  updatedAt: DateSchema,
});

export const AttachmentEntity = z.object({
  id:       z.string().uuid(),
  type:     AttachmentTypeEntity,
  category: z.string().min(1),
  name:     z.string().min(1),
  link:     z.string().min(1),
  metadata: AttachmentMetadataEntity,
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  quote:    z.object({ id: z.string() }).nullable(),
});

export const AdjustmentEntity = z.object({
  id:              z.string(),
  name:            z.string(),
  type:            z.string(),
  calculationType: CalculationTypeEntity,
  value:           z.union([z.number(), z.string().transform(Number)]),
  amount:          z.union([z.number(), z.string().transform(Number)]).nullish(),
  order:           z.coerce.number(),
  description:     z.string().nullish(),
  createdAt:       z.coerce.date(),
  updatedAt:       z.coerce.date(),
});

export const QuoteItemEntity = z.object({
  id:          z.number(),
  quantity:    z.number(),
  price:       z.string().nullish(),
  category:    z.string(),
  annotations: z.string().nullish(),
  product:     ProductEntity,
});

export const QuoteEntity = z.object({
  id:            z.string(),
  companyId:     z.number().int().default(1),
  expireDate:    z.coerce.date().nullish(),
  deliveryDate:  z.coerce.date().nullish(),
  annotations:   z.string().nullish(),
  observations:  z.string().nullish(),
  paymentType:   z.string().nullish(),
  deliverySite:  z.string().nullish(),
  totalPrice:    z.coerce.number(),
  priority:      QuotePriorityEntity,
  currency:      CurrencyEntity,
  status:        QuoteStatusEntity,
  approvedAt:    z.coerce.date().nullish(),
  createdAt:     z.coerce.date(),
  updatedAt:     z.coerce.date(),
  approvedBy:    z.lazy(() => UserEntity).nullish(),
  items:         z.lazy(() => z.array(QuoteItemEntity)).nullish(),
  attachments:   z.lazy(() => z.array(AttachmentEntity)).nullish(),
  client:        z.lazy(() => ClientEntity).nullish(),
  adjustments:   z.lazy(() => z.array(AdjustmentEntity)).nullish(),
  author:        z.lazy(() => UserEntity).nullish(),
});

// Output schemas used by routes
const QuoteItemSummaryEntity = QuoteItemEntity.omit({ product: true });

export const QuoteListOutput = z.object({
  data:       z.array(QuoteEntity),
  total:      z.number(),
  page:       z.number(),
  limit:      z.number(),
  totalPages: z.number(),
  hasNext:    z.boolean(),
  hasPrev:    z.boolean(),
}).strict();

export const RemoveQuoteOutput = z.object({
  raw:      z.unknown(),
  affected: z.number().nullable().optional(),
});

export const UpdateItemPriceOutput = z.object({
  message:    z.string(),
  item:       QuoteItemSummaryEntity,
  totalPrice: z.number(),
});

export const ItemsWithoutPriceOutput = z.object({
  quoteId:    z.string(),
  data:       z.array(QuoteItemSummaryEntity),
  count:      z.number(),
  totalItems: z.number(),
});

export type CalculationTypeEntity  = z.infer<typeof CalculationTypeEntity>;
export type CurrencyEntity         = z.infer<typeof CurrencyEntity>;
export type QuotePriorityEntity    = z.infer<typeof QuotePriorityEntity>;
export type QuoteStatusEntity      = z.infer<typeof QuoteStatusEntity>;
export type QuoteStatusLabelEntity = z.infer<typeof QuoteStatusLabelEntity>;
export type AttachmentMetadataEntity = z.infer<typeof AttachmentMetadataEntity>;
export type AttachmentTypeEntity     = z.infer<typeof AttachmentTypeEntity>;
export type AttachmentEntity       = z.infer<typeof AttachmentEntity>;
export type AdjustmentEntity       = z.infer<typeof AdjustmentEntity>;
export type QuoteItemEntity        = z.infer<typeof QuoteItemEntity>;
export type QuoteEntity            = z.infer<typeof QuoteEntity>;
export type QuoteListOutput        = z.infer<typeof QuoteListOutput>;
export type RemoveQuoteOutput      = z.infer<typeof RemoveQuoteOutput>;
export type UpdateItemPriceOutput  = z.infer<typeof UpdateItemPriceOutput>;
export type ItemsWithoutPriceOutput = z.infer<typeof ItemsWithoutPriceOutput>;
