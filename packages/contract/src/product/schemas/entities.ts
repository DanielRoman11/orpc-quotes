import { ProductSchema, type Product } from "./entities/product.ts";

export const ProductEntities = {
  product: ProductSchema,
} as const;

export type { Product };
