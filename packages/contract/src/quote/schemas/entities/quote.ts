import z from "zod/v4";

import { AttachmentSchema } from "./attachment.ts";
import { AdjustmentSchema } from "./adjustment.ts";
import { QuoteItemSchema } from "./quote-item.ts";
import { ClientSchema } from "../../../client/client.ts";
import { UserSchema } from "../../../user/user.ts";
import {
  QuotePrioritySchema,
  CurrencySchema,
  QuoteStatusSchema,
} from "../types/constants-type.ts";

const AbstractQuoteSchema = z.object({
  id: z.string(),
  expireDate: z.coerce.date().nullish(),
  deliveryDate: z.coerce.date().nullish(),
  annotations: z.string().nullish(),
  observations: z.string().nullish(),
  paymentType: z.string().nullish(),
  deliverySite: z.string().nullish(),
  totalPrice: z.coerce.number(),
  priority: QuotePrioritySchema,
  currency: CurrencySchema,
  status: QuoteStatusSchema,
  approvedAt: z.coerce.date().nullish(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const QuoteSchema = AbstractQuoteSchema.extend({
  approvedBy: z.lazy(() => UserSchema).nullish(),
  items: z.lazy(() => z.array(QuoteItemSchema)).nullish(),
  attachments: z.lazy(() => z.array(AttachmentSchema)).nullish(),
  client: z.lazy(() => ClientSchema).nullish(),
  adjustments: z.lazy(() => z.array(AdjustmentSchema)).nullish(),
  author: z.lazy(() => UserSchema).nullish(),
});

export type Quote = z.infer<typeof QuoteSchema>;
