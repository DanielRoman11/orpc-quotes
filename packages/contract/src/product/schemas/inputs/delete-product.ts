import { z } from "zod";

export const DeleteProductInputSchema = z.object({
  id: z.number(),
});

export type DeleteProductInput = z.infer<typeof DeleteProductInputSchema>;
