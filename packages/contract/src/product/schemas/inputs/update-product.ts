import { z } from "zod";

export const UpdateProductInputSchema = z.object({
  id: z.number(),
  description: z.string(),
  unit: z.string(),
});

export type UpdateProductInput = z.infer<typeof UpdateProductInputSchema>;
