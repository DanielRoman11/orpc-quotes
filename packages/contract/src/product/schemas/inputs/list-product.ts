import { z } from "zod";

export const ListProductInputSchema = z.object({
  search: z.string().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10),
});

export type ListProductInput = z.infer<typeof ListProductInputSchema>;
