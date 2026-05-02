import { z } from "zod";

export const FindProductInputSchema = z.object({
  id: z.number(),
});

export type FindProductInput = z.infer<typeof FindProductInputSchema>;
