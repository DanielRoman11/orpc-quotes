import z from "zod/v4";

export const ProductInputSchema = z.object({
  id: z.number().positive().optional(),
  description: z.string().min(5),
  unit: z.string().min(1).max(20).nullable(),
});

export type ProductInput = z.infer<typeof ProductInputSchema>;
