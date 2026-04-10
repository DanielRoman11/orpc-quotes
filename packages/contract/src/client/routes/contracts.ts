import { oc } from "@orpc/contract";
import {
  CreateClientInputSchema,
  UpdateClientInputSchema,
} from "../schemas/index.ts";
import z from "zod";

export const createClientContract = oc.input(CreateClientInputSchema).route({
  method: "POST",
  path: "/client",
  summary: "Crea un nuevo cliente",
  tags: ["Client"],
});

export const listClientContract = oc.route({
  method: "GET",
  path: "/client",
  summary: "Obtiene todos los clientes",
  tags: ["Client"],
});

export const suggestionsClientContract = oc
  .input(z.object({ companyName: z.string().min(1) }))
  .route({
    method: "GET",
    path: "/client/suggestions",
    summary: "Obtiene sugerencias de clientes por nombre de compañía",
    tags: ["Client"],
  });

export const findClientContract = oc
  .input(z.object({ id: z.coerce.number().int().min(1) }))
  .route({
    method: "GET",
    path: "/client/{id}",
    summary: "Obtiene un cliente por su ID",
    tags: ["Client"],
  });

export const updateClientContract = oc.input(UpdateClientInputSchema).route({
  method: "PATCH",
  path: "/client/{id}",
  summary: "Actualiza un cliente existente",
  tags: ["Client"],
});

export const removeClientContract = oc
  .input(z.object({ id: z.coerce.number().int().min(1) }))
  .route({
    method: "DELETE",
    path: "/client/{id}",
    summary: "Elimina un cliente",
    tags: ["Client"],
  });
