import z from "zod/v4";

import { AttachmentSchema } from "./attachment.ts";
import { QuoteItemSchema } from "./quote-item.ts";
import { ClientSchema } from "../../../client/index.ts";
import { UserSchema } from "../../../user/index.ts";
import {
  QuotePrioritySchema,
  CurrencySchema,
  QuoteStatusSchema,
} from "../types/constants-type.ts";

const AbstractQuoteSchema = z.object({
  id: z.string(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  expireDate: z.coerce.date(),
  deliveryDate: z.coerce.date().nullish(),
  author: z.string(),
  annotations: z.string().optional(),
  totalPrice: z.number(),
  priority: QuotePrioritySchema,
  currency: CurrencySchema,
  status: QuoteStatusSchema,
  approvedBy: z.lazy(() => UserSchema).optional(),
});

export const QuoteSchema = AbstractQuoteSchema.extend({
  items: z.array(QuoteItemSchema),
  author: z.lazy(() => UserSchema).optional(),
  attachments: z.lazy(() => z.array(AttachmentSchema)).optional(),
  client: z.lazy(() => ClientSchema),
});

export type Quote = z.infer<typeof QuoteSchema>;
