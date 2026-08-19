import { z } from "zod";
import { route } from "../../_lib/define.js";
import { ProductInputs } from "../inputs.js";
import { ProductEntity } from "../entities.js";

export const crudProductRoutes = {
  list: route({
    method: "GET",
    path: "/product",
    input: ProductInputs.listInput,
    output: z.array(ProductEntity),
    tags: ["Product"],
  }),
  find: route({
    method: "GET",
    path: "/product/{id}",
    input: ProductInputs.findInput,
    output: ProductEntity,
    tags: ["Product"],
  }),
  create: route({
    method: "POST",
    path: "/product",
    input: ProductInputs.createInput,
    output: ProductEntity,
    tags: ["Product"],
  }),
  update: route({
    method: "PUT",
    path: "/product/{id}",
    input: ProductInputs.updateInput,
    output: ProductEntity,
    tags: ["Product"],
  }),
  delete: route({
    method: "DELETE",
    path: "/product/{id}",
    input: ProductInputs.deleteInput,
    output: z.void(),
    tags: ["Product"],
  }),
} as const;
