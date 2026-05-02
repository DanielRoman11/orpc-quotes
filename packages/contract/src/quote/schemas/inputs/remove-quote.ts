import z from "zod/v4";

export const RemoveQuoteInputSchema = z.object({
  id: z.string().min(1),
});

export type RemoveQuoteInput = z.infer<typeof RemoveQuoteInputSchema>;
