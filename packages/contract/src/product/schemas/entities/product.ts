import { z } from "zod";

export const ProductSchema = z.object({
  id: z.number(),
  description: z.string(),
  unit: z.string(),
});

export type Product = z.infer<typeof ProductSchema>;
