import { z } from "zod";

export const CreateProductInputSchema = z.object({
  description: z.string(),
  unit: z.string(),
});

export type CreateProductInput = z.infer<typeof CreateProductInputSchema>;
