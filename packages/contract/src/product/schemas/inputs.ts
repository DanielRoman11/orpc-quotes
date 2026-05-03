import {
  CreateProductInputSchema,
  type CreateProductInput,
} from "./inputs/create-product.ts";
import {
  DeleteProductInputSchema,
  type DeleteProductInput,
} from "./inputs/delete-product.ts";
import {
  FindProductInputSchema,
  type FindProductInput,
} from "./inputs/find-product.ts";
import {
  ListProductInputSchema,
  type ListProductInput,
} from "./inputs/list-product.ts";
import {
  ProductSuggestionsInputSchema,
  type ProductSuggestionsInput,
} from "./inputs/product-suggestions.ts";
import {
  UpdateProductInputSchema,
  type UpdateProductInput,
} from "./inputs/update-product.ts";

export const ProductInputs = {
  suggestions: ProductSuggestionsInputSchema,
  find: FindProductInputSchema,
  list: ListProductInputSchema,
  create: CreateProductInputSchema,
  update: UpdateProductInputSchema,
  delete: DeleteProductInputSchema,
} as const;

export type {
  ProductSuggestionsInput,
  FindProductInput,
  ListProductInput,
  CreateProductInput,
  UpdateProductInput,
  DeleteProductInput,
};
