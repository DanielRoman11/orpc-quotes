import { z } from "zod";

export const ProductEntity = z.object({
  id:          z.number(),
  description: z.string(),
  unit:        z.string(),
});

export type ProductEntity = z.infer<typeof ProductEntity>;
