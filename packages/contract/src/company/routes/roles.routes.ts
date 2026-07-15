import { z } from "zod/v4";
import { route } from "../../_lib/define.js";
import { CompanyInputs } from "../inputs.js";
import { CompanyEntity } from "../entities.js";

export const roleRoutes = {
  createRole: route({
    method: "POST",
    path: "/company/{companyId}/role",
    input: CompanyInputs.createRoleInput,
    output: CompanyEntity,
    tags: ["Company"],
  }),
  listRoles: route({
    method: "GET",
    path: "/company/{companyId}/role",
    input: CompanyInputs.listRolesInput,
    output: z.array(CompanyEntity),
    tags: ["Company"],
  }),
  findRole: route({
    method: "GET",
    path: "/company/{companyId}/role/{id}",
    input: CompanyInputs.findRoleInput,
    output: CompanyEntity,
    tags: ["Company"],
  }),
  updateRole: route({
    method: "PATCH",
    path: "/company/{companyId}/role/{id}",
    input: CompanyInputs.updateRoleInput,
    output: CompanyEntity,
    tags: ["Company"],
  }),
  removeRole: route({
    method: "DELETE",
    path: "/company/{companyId}/role/{id}",
    input: CompanyInputs.removeRoleInput,
    output: z.void(),
    tags: ["Company"],
  }),
} as const;
