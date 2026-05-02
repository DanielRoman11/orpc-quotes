import z from "zod/v4";

import { ProductSchema } from "../../../product/schemas/entities/product.ts";

const AbstractQuoteItemSchema = z.object({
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
