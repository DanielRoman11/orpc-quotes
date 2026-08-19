import { z } from "zod/v4";
import { route } from "../../_lib/define.js";
import { CompanyInputs } from "../inputs.js";
import { CompanyEntity } from "../entities.js";

export const crudCompanyRoutes = {
  list: route({
    method: "GET",
    path: "/company",
    input: CompanyInputs.findAllInput,
    output: z.array(CompanyEntity),
    tags: ["Company"],
  }),
  create: route({
    method: "POST",
    path: "/company",
    input: CompanyInputs.createInput,
    output: CompanyEntity,
    tags: ["Company"],
  }),
  find: route({
    method: "GET",
    path: "/company/{id}",
    input: CompanyInputs.findInput,
    output: CompanyEntity,
    tags: ["Company"],
  }),
  update: route({
    method: "PATCH",
    path: "/company/{id}",
    input: CompanyInputs.updateInput,
    output: CompanyEntity,
    tags: ["Company"],
  }),
  remove: route({
    method: "DELETE",
    path: "/company/{id}",
    input: CompanyInputs.removeInput,
    output: z.void(),
    tags: ["Company"],
  }),
} as const;
