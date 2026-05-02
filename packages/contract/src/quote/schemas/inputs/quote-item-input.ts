import z from "zod/v4";

import { ProductInputSchema } from "./product-input.ts";

export const QuoteItemInputSchema = z.object({
  quantity: z.number().positive().nullable(),
  category: z.string().min(2).max(255).optional(),
  annotations: z.string().optional(),
  price: z.number().positive().optional().nullable(),
  product: ProductInputSchema,
});

export type QuoteItemInput = z.infer<typeof QuoteItemInputSchema>;
