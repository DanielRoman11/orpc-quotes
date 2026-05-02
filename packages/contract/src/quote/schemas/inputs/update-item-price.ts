import z from "zod/v4";

export const UpdateItemPriceInputSchema = z.object({
  id: z.string().min(1),
  itemId: z.coerce.number().int().min(1),
  price: z.number().positive(),
});

export type UpdateItemPriceInput = z.infer<typeof UpdateItemPriceInputSchema>;
