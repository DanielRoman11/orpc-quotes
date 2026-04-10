import { oc } from "@orpc/contract";
import z from "zod";

export const suggestionsProductContract = oc
  .input(
    z.object({
      description: z.string(),
    }),
  )
  .route({
    method: "GET",
    path: "/product/suggestions",
    summary: "Obtiene sugerencias de productos por descripción",
    tags: ["Product"],
  });

export const findProductContract = oc
  .input(
    z.object({
      id: z.number(),
    }),
  )
  .route({
    method: "GET",
    path: "/product/:id",
    summary: "Obtiene un producto por id",
    tags: ["Product"],
  });

const ListProductInputSchema = z.object({
  search: z.string().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10),
});
export type ListProductInput = z.infer<typeof ListProductInputSchema>;

export const listProductContract = oc.input(ListProductInputSchema).route({
  method: "GET",
  path: "/product",
  summary: "Obtiene productos paginados por descripción",
  tags: ["Product"],
});

const CreateProductInputSchema = z.object({
  description: z.string(),
  unit: z.string(),
});
export type CreateProductInput = z.infer<typeof CreateProductInputSchema>;

export const createProductContract = oc.input(CreateProductInputSchema).route({
  method: "POST",
  path: "/product",
  summary: "Crea un nuevo producto",
  tags: ["Product"],
});

const UpdateProductInputSchema = z.object({
  id: z.number(),
  description: z.string(),
  unit: z.string(),
});
export type UpdateProductInput = z.infer<typeof UpdateProductInputSchema>;

export const updateProductContract = oc.input(UpdateProductInputSchema).route({
  method: "PUT",
  path: "/product/:id",
  summary: "Actualiza un producto",
  tags: ["Product"],
});

export const deleteProductContract = oc
  .input(
    z.object({
      id: z.number(),
    }),
  )
  .route({
    method: "DELETE",
    path: "/product/:id",
    summary: "Elimina un producto",
    tags: ["Product"],
  });
