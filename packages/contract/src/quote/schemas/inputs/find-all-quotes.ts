import z from "zod/v4";

export const FindAllQuotesInputSchema = z.object({
  search: z.string().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10),
  distribute: z.coerce.boolean().optional().default(false),
});

export type FindAllQuotesInput = z.infer<typeof FindAllQuotesInputSchema>;
