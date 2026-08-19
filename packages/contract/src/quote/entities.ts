import z from "zod/v4"
import { ClientEntity } from "../client/entities.js"
import { UserEntity } from "../user/entities.js"
import { ProductEntity } from "../product/entities.js"
import type { QuoteResponse } from "@repo/protos"

const priorityValues = ["low", "medium", "high", "urgent", "critical"] as const
const statusValues = [
  "draft",
  "under_review",
  "sent",
  "viewed",
  "in_negotiation",
  "approved",
  "rejected",
  "expired",
  "cancelled",
] as const

function preprocessEnum<T extends readonly string[]>(values: T) {
  return z.preprocess(
    (val) => {
      if (typeof val === "number") return values[val] ?? values[0]
      if (typeof val === "string") return val.toLowerCase()
      return val
    },
    z.enum(values),
  )
}

export const CalculationTypeEntity = preprocessEnum(["percentage", "fixed"] as const)

export const CurrencyEntity = z.preprocess(
  (val) => {
    if (typeof val === "number") {
      const map = ["COP", "COP", "USD", "EUR"] as const
      return map[val as number] ?? "COP"
    }
    if (typeof val === "string") return val.toUpperCase()
    return val
  },
  z.enum(["COP", "USD", "EUR"]),
)

export const QuotePriorityEntity = preprocessEnum(priorityValues)

export const QuoteStatusEntity = preprocessEnum(statusValues)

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
])

export const AttachmentTypeEntity = z.preprocess(
  (val) => {
    if (typeof val === "number") {
      const map = ["upload", "upload", "link"] as const
      return map[val as number] ?? "upload"
    }
    if (typeof val === "string") return val.toLowerCase()
    return val
  },
  z.enum(["upload", "link"]),
)

export const DateSchema = z
  .union([z.string(), z.iso.date(), z.iso.datetime(), z.date()])
  .nullable()

export const AttachmentMetadataEntity = z.object({
  fileId: z.string().nullable().optional(),
  url: z.string().nullable().optional(),
  name: z.string().nullish(),
  mimeType: z.string().nullish(),
  size: z.number().int().nonnegative().nullable().optional(),
  createdAt: z.string().nullish(),
  updatedAt: z.string().nullish(),
})

export const AttachmentEntity = z.object({
  id: z.string(),
  type: AttachmentTypeEntity,
  category: z.string().min(1),
  name: z.string().min(1),
  link: z.string().min(1),
  metadata: AttachmentMetadataEntity.optional(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  quoteId: z.string().nullish(),
})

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
})

export const QuoteItemEntity = z
  .object({
    id: z.number(),
    quantity: z.number(),
    price: z.string().nullish(),
    category: z.string(),
    annotations: z.string().nullish(),
    productId: z.number().optional(),
    productDescription: z.string().optional(),
    productUnit: z.string().nullish().optional(),
    product: ProductEntity.optional(),
  })
  .transform((item) => ({
    id: item.id,
    quantity: item.quantity,
    price: item.price ?? null,
    category: item.category,
    annotations: item.annotations ?? null,
    product: item.product ?? {
      id: item.productId ?? 0,
      description: item.productDescription ?? "",
      unit: item.productUnit ?? null,
    },
  }))

export const QuoteEntity = z.object({
  id: z.string(),
  companyId: z.number().int().default(1),
  expireDate: DateSchema,
  deliveryDate: DateSchema,
  annotations: z.string().nullish(),
  observations: z.string().nullish(),
  paymentType: z.string().nullish(),
  deliverySite: z.string().nullish(),
  totalPrice: z.coerce.number(),
  priority: QuotePriorityEntity,
  currency: CurrencyEntity,
  status: QuoteStatusEntity,
  approvedAt: z.string().nullish(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  approvedBy: z.union([z.number(), z.lazy(() => UserEntity)]).nullish(),
  items: z.lazy(() => z.array(QuoteItemEntity)).nullish(),
  attachments: z.lazy(() => z.array(AttachmentEntity)).nullish(),
  client: z.union([z.number(), z.lazy(() => ClientEntity)]).nullish(),
  adjustments: z.lazy(() => z.array(AdjustmentEntity)).nullish(),
  author: z.union([z.number(), z.lazy(() => UserEntity)]).nullish(),
})

export type QuoteEntityProto = QuoteResponse

export type CalculationTypeEntity = z.infer<typeof CalculationTypeEntity>
export type CurrencyEntity = z.infer<typeof CurrencyEntity>
export type QuotePriorityEntity = z.infer<typeof QuotePriorityEntity>
export type QuoteStatusEntity = z.infer<typeof QuoteStatusEntity>
export type QuoteStatusLabelEntity = z.infer<typeof QuoteStatusLabelEntity>
export type AttachmentMetadataEntity = z.infer<typeof AttachmentMetadataEntity>
export type AttachmentTypeEntity = z.infer<typeof AttachmentTypeEntity>
export type AttachmentEntity = z.infer<typeof AttachmentEntity>
export type AdjustmentEntity = z.infer<typeof AdjustmentEntity>
export type QuoteItemEntity = z.infer<typeof QuoteItemEntity>
export type QuoteEntity = z.infer<typeof QuoteEntity>
