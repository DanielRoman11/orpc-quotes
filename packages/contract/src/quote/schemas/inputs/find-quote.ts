import z from "zod/v4";

export const FindQuoteInputSchema = z.object({
  id: z.string().min(1),
  relations: z
    .object({
      client: z.boolean().optional().default(false),
      author: z.boolean().optional().default(false),
      attachments: z.boolean().optional().default(false),
      adjustments: z.boolean().optional().default(false),
    })
    .optional(),
});

export type FindQuoteInput = z.infer<typeof FindQuoteInputSchema>;
