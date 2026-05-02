import z from "zod";

export const GoogleAuthUrlInputSchema = z.object({
  redirectUri: z.string().url().optional(),
  state: z.string().min(1).max(500).optional(),
  prompt: z.string().min(1).max(50).optional(),
});

export type GoogleAuthUrlInput = z.infer<typeof GoogleAuthUrlInputSchema>;
