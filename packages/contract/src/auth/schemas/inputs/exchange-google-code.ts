import z from "zod";

export const ExchangeGoogleCodeInputSchema = z.object({
  code: z.string().min(1),
  redirectUri: z.string().url().optional(),
});

export type ExchangeGoogleCodeInput = z.infer<
  typeof ExchangeGoogleCodeInputSchema
>;
