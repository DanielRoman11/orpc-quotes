import z from "zod/v4";

export const GetItemsWithoutPriceInputSchema = z.object({
  id: z.string().min(1),
});

export type GetItemsWithoutPriceInput = z.infer<
  typeof GetItemsWithoutPriceInputSchema
>;
