import z from "zod/v4";

import { CreateQuoteInputSchema } from "./create-quote.ts";

export const UpdateQuoteInputSchema = CreateQuoteInputSchema.partial().extend({
  id: z.string().min(1),
});

export type UpdateQuoteInput = z.infer<typeof UpdateQuoteInputSchema>;
