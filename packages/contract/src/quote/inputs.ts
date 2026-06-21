import z from "zod/v4";
import { ClientInputs } from "../client/inputs.js";
import {
  CalculationTypeEntity,
  CurrencyEntity,
  QuotePriorityEntity,
  QuoteStatusEntity,
  DateSchema,
  AttachmentMetadataEntity,
} from "./entities.js";

const createQuoteSchema = z.object({
  expireDate:   DateSchema.optional(),
  deliveryDate: DateSchema.optional(),
  annotations:  z.string().min(3).max(250).optional(),
  observations: z.string().min(3).max(250).optional(),
  paymentType:  z.string().min(1).max(255).optional(),
  deliverySite: z.string().min(1).max(255).optional(),
  priority:     QuotePriorityEntity.optional(),
  currency:     CurrencyEntity.optional(),
  status:       QuoteStatusEntity.optional(),
  approvedBy:   z.number().min(1).optional(),
  approvedAt:   DateSchema.optional(),
  author:       z.string().min(1).optional(),
  client:       ClientInputs.create,
  items: z.array(z.object({
    quantity:    z.number().positive().nullable(),
    category:    z.string().min(2).max(255).optional(),
    annotations: z.string().optional(),
    price:       z.number().positive().optional().nullable(),
    product: z.object({
      id:          z.number().positive().optional(),
      description: z.string().min(5),
      unit:        z.string().min(1).max(20).nullable(),
    }),
  })).min(1),
  adjustments: z.array(z.object({
    id:              z.string().uuid().optional(),
    name:            z.string().min(1).max(255),
    type:            z.string().min(1).max(255),
    calculationType: CalculationTypeEntity,
    value:           z.number(),
    amount:          z.number().nullable().optional(),
    order:           z.number(),
    description:     z.string().max(255).nullish(),
  })).optional(),
  createdAt: DateSchema.optional(),
});

export const QuoteInputs = {
  findQuote: z.object({
    id: z.string().min(1),
    relations: z.object({
      client:      z.boolean().optional().default(false),
      author:      z.boolean().optional().default(false),
      attachments: z.boolean().optional().default(false),
      adjustments: z.boolean().optional().default(false),
    }).optional(),
  }),
  createQuote:            createQuoteSchema,
  updateQuote:            createQuoteSchema.partial().extend({ id: z.string().min(1) }),
  findAllQuotes: z.object({
    search:     z.string().optional(),
    page:       z.coerce.number().min(1).default(1),
    limit:      z.coerce.number().min(1).max(100).default(10),
    distribute: z.coerce.boolean().optional().default(false),
  }),
  removeQuote: z.object({
    id: z.string().min(1),
  }),
  updateItemPrice: z.object({
    id:     z.string().min(1),
    itemId: z.coerce.number().int().min(1),
    price:  z.number().positive(),
  }),
  getItemsWithoutPrice: z.object({
    id: z.string().min(1),
  }),
  uploadAttachment: z.object({
    id:       z.string().min(1),
    category: z.string().min(1),
    file:     z.file(),
    metadata: AttachmentMetadataEntity,
  }),
  manualLinkAttachment: z.object({
    id:       z.string().min(1),
    category: z.string().min(1),
    link:     z.string().min(1),
    metadata: AttachmentMetadataEntity,
  }),
} as const;

export type QuoteInputs = {
  [K in keyof typeof QuoteInputs]: z.infer<(typeof QuoteInputs)[K]>
};
