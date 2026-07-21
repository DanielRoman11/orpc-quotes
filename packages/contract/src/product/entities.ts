import { z } from "zod";
import type { ProductResponse } from "@repo/protos";

export const ProductEntity = z.object({
  id: z.number(),
  description: z.string(),
  unit: z.string(),
});

export type ProductEntityProto = ProductResponse;
export type ProductEntity = z.infer<typeof ProductEntity>;
