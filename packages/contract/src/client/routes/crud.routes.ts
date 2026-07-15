import { z } from "zod";
import { route } from "../../_lib/define.js";
import { ClientInputs } from "../inputs.js";
import { ClientEntity } from "../entities.js";

export const crudClientRoutes = {
  list: route({
    method: "GET",
    path: "/client",
    input: ClientInputs.findAllInput,
    output: z.array(ClientEntity),
    tags: ["Client"],
  }),
  find: route({
    method: "GET",
    path: "/client/{id}",
    input: ClientInputs.findInput,
    output: ClientEntity,
    tags: ["Client"],
  }),
  create: route({
    method: "POST",
    path: "/client",
    input: ClientInputs.createInput,
    output: ClientEntity,
    tags: ["Client"],
  }),
  update: route({
    method: "PATCH",
    path: "/client/{id}",
    input: ClientInputs.updateInput,
    output: ClientEntity,
    tags: ["Client"],
  }),
  remove: route({
    method: "DELETE",
    path: "/client/{id}",
    input: ClientInputs.removeInput,
    output: z.void(),
    tags: ["Client"],
  }),
} as const;
