import { z } from "zod";

export const ClientSuggestionsInputSchema = z.object({
  companyName: z.string().min(1),
});

export type ClientSuggestionsInput = z.infer<
  typeof ClientSuggestionsInputSchema
>;
