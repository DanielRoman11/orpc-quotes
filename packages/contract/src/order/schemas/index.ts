import { z } from "zod";
import { AbstractQuoteSchema } from "../../quote/schemas/index.ts";

export const OrderStatusSchema = z.enum([
  "En Progreso",
  "Aprobada",
  "Rechazada",
]);

export const AbstractOrderSchema = z.object({
  id: z.string(),
  createdAt: z.coerce.date().nullish(),
  updatedAt: z.coerce.date().nullish(),
  status: OrderStatusSchema,
  statusChangeAt: z.coerce.date(),
  paymentTerms: z.string(),
  totalPrice: z.number(),
  deliveryDate: z.coerce.date(),
  deliveryLocation: z.string(),
  notes: z.string().nullish(),
});

export const OrderSchema = AbstractOrderSchema.extend({
  quote: z.lazy(() => AbstractQuoteSchema.nullish()),
});

export type Order = z.infer<typeof OrderSchema>;
