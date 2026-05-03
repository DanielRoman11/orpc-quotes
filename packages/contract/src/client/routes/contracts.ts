import { oc } from "@orpc/contract";
import { ClientInputs } from "../schemas.ts";

export const createClientContract = oc.input(ClientInputs.create).route({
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
  .input(ClientInputs.suggestions)
  .route({
    method: "GET",
    path: "/client/suggestions",
    summary: "Obtiene sugerencias de clientes por nombre de compañía",
    tags: ["Client"],
  });

export const findClientContract = oc.input(ClientInputs.find).route({
  method: "GET",
  path: "/client/{id}",
  summary: "Obtiene un cliente por su ID",
  tags: ["Client"],
});

export const updateClientContract = oc.input(ClientInputs.update).route({
  method: "PATCH",
  path: "/client/{id}",
  summary: "Actualiza un cliente existente",
  tags: ["Client"],
});

export const removeClientContract = oc.input(ClientInputs.remove).route({
  method: "DELETE",
  path: "/client/{id}",
  summary: "Elimina un cliente",
  tags: ["Client"],
});
