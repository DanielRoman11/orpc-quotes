import { z } from "zod";

export const RemoveClientInputSchema = z.object({
  id: z.coerce.number().int().min(1),
});

export type RemoveClientInput = z.infer<typeof RemoveClientInputSchema>;
