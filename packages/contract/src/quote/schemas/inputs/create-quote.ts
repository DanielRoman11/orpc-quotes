import z from "zod/v4";

import { CreateClientInputSchema } from "../../../client/schemas/inputs/create-client.ts";
import { AdjustmentInputSchema } from "./adjustment-input.ts";
import { DateInputSchema } from "./date-input.ts";
import { QuoteItemInputSchema } from "./quote-item-input.ts";
import {
  CurrencySchema,
  QuoteStatusSchema,
  QuotePrioritySchema,
} from "../types/constants-type.ts";

export const CreateQuoteInputSchema = z.object({
  expireDate: DateInputSchema.optional(),
  deliveryDate: DateInputSchema.optional(),
  annotations: z.string().min(3).max(250).optional(),
  observations: z.string().min(3).max(250).optional(),
  paymentType: z.string().min(1).max(255).optional(),
  deliverySite: z.string().min(1).max(255).optional(),
  priority: QuotePrioritySchema.optional(),
  currency: CurrencySchema.optional(),
  status: QuoteStatusSchema.optional(),
  approvedBy: z.number().min(1).optional(),
  approvedAt: DateInputSchema.optional(),
  author: z.string().min(1).optional(),
  items: z.array(QuoteItemInputSchema).min(1),
  adjustments: z.array(AdjustmentInputSchema).optional(),
  client: CreateClientInputSchema,
  createdAt: DateInputSchema.optional(),
});

export type CreateQuoteInput = z.infer<typeof CreateQuoteInputSchema>;
