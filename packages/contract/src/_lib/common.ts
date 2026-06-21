import { z } from "zod";

export const PaginationInput = z.object({
  page:  z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
});

export const DateRangeInput = z.object({
  from: z.string().datetime().optional(),
  to:   z.string().datetime().optional(),
});
