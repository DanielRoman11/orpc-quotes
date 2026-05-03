import { oc } from "@orpc/contract";
import { ProductInputs } from "../schemas.ts";

export const suggestionsProductContract = oc
  .input(ProductInputs.suggestions)
  .route({
    method: "GET",
    path: "/product/suggestions",
    summary: "Obtiene sugerencias de productos por descripción",
    tags: ["Product"],
  });

export const findProductContract = oc.input(ProductInputs.find).route({
  method: "GET",
  path: "/product/:id",
  summary: "Obtiene un producto por id",
  tags: ["Product"],
});

export const listProductContract = oc.input(ProductInputs.list).route({
  method: "GET",
  path: "/product",
  summary: "Obtiene productos paginados por descripción",
  tags: ["Product"],
});

export const createProductContract = oc.input(ProductInputs.create).route({
  method: "POST",
  path: "/product",
  summary: "Crea un nuevo producto",
  tags: ["Product"],
});

export const updateProductContract = oc.input(ProductInputs.update).route({
  method: "PUT",
  path: "/product/:id",
  summary: "Actualiza un producto",
  tags: ["Product"],
});

export const deleteProductContract = oc.input(ProductInputs.delete).route({
  method: "DELETE",
  path: "/product/:id",
  summary: "Elimina un producto",
  tags: ["Product"],
});
