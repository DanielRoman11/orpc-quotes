import { z } from "zod";

export const FindClientInputSchema = z.object({
  id: z.coerce.number().int().min(1),
});

export type FindClientInput = z.infer<typeof FindClientInputSchema>;
