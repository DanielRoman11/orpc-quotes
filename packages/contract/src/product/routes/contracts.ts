import { oc } from "@orpc/contract";
import {
  CreateProductInputSchema,
  DeleteProductInputSchema,
  FindProductInputSchema,
  ListProductInputSchema,
  ProductSuggestionsInputSchema,
  UpdateProductInputSchema,
} from "../schemas/index.ts";

export const suggestionsProductContract = oc
  .input(ProductSuggestionsInputSchema)
  .route({
    method: "GET",
    path: "/product/suggestions",
    summary: "Obtiene sugerencias de productos por descripción",
    tags: ["Product"],
  });

export const findProductContract = oc.input(FindProductInputSchema).route({
  method: "GET",
  path: "/product/:id",
  summary: "Obtiene un producto por id",
  tags: ["Product"],
});

export const listProductContract = oc.input(ListProductInputSchema).route({
  method: "GET",
  path: "/product",
  summary: "Obtiene productos paginados por descripción",
  tags: ["Product"],
});

export const createProductContract = oc.input(CreateProductInputSchema)
  .route({
      method: "POST",
      path: "/product",
      summary: "Crea un nuevo producto",
      tags: ["Product"],
  });

export const updateProductContract = oc.input(UpdateProductInputSchema).route({
  method: "PUT",
  path: "/product/:id",
  summary: "Actualiza un producto",
  tags: ["Product"],
});

export const deleteProductContract = oc.input(DeleteProductInputSchema).route({
  method: "DELETE",
  path: "/product/:id",
  summary: "Elimina un producto",
  tags: ["Product"],
});
