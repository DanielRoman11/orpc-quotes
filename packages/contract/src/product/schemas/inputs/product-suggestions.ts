import { z } from "zod";

export const ProductSuggestionsInputSchema = z.object({
  description: z.string(),
});

export type ProductSuggestionsInput = z.infer<
  typeof ProductSuggestionsInputSchema
>;
