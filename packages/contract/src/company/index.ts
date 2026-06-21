import z from "zod";
import { route, router }     from "../_lib/define.js";
import { CompanyInputs }     from "./inputs.js";
import { CompanyEntity }     from "./entities.js";

export const companyRouter = router({
  list:            route({ method: "GET",    path: "/company",                          input: CompanyInputs.findAll,        output: z.array(CompanyEntity),   tags: ["Company"] }),
  create:          route({ method: "POST",   path: "/company",                          input: CompanyInputs.create,         output: CompanyEntity,             tags: ["Company"] }),
  find:            route({ method: "GET",    path: "/company/{id}",                     input: CompanyInputs.find,           output: CompanyEntity,             tags: ["Company"] }),
  update:          route({ method: "PATCH",  path: "/company/{id}",                     input: CompanyInputs.update,         output: CompanyEntity,             tags: ["Company"] }),
  remove:          route({ method: "DELETE", path: "/company/{id}",                     input: CompanyInputs.remove,         output: z.void(),                  tags: ["Company"] }),
  createRole:      route({ method: "POST",   path: "/company/{companyId}/role",         input: CompanyInputs.createRole,     output: CompanyEntity,             tags: ["Company"] }),
  listRoles:       route({ method: "GET",    path: "/company/{companyId}/role",         input: CompanyInputs.listRoles,      output: z.array(CompanyEntity),    tags: ["Company"] }),
  findRole:        route({ method: "GET",    path: "/company/{companyId}/role/{id}",    input: CompanyInputs.findRole,       output: CompanyEntity,             tags: ["Company"] }),
  updateRole:      route({ method: "PATCH",  path: "/company/{companyId}/role/{id}",    input: CompanyInputs.updateRole,     output: CompanyEntity,             tags: ["Company"] }),
  removeRole:      route({ method: "DELETE", path: "/company/{companyId}/role/{id}",    input: CompanyInputs.removeRole,     output: z.void(),                  tags: ["Company"] }),
  addMember:       route({ method: "POST",   path: "/company/{companyId}/member",       input: CompanyInputs.addMember,      output: CompanyEntity,             tags: ["Company"] }),
  listMembers:     route({ method: "GET",    path: "/company/{companyId}/member",       input: CompanyInputs.listMembers,    output: z.array(CompanyEntity),    tags: ["Company"] }),
  updateMember:    route({ method: "PATCH",  path: "/company/{companyId}/member/{userId}",  input: CompanyInputs.updateMember, output: CompanyEntity,          tags: ["Company"] }),
  removeMember:    route({ method: "DELETE", path: "/company/{companyId}/member/{userId}",  input: CompanyInputs.removeMember, output: z.void(),               tags: ["Company"] }),
  listPermissions: route({ method: "GET",    path: "/permission",                       input: CompanyInputs.listPermissions, output: z.array(CompanyEntity), tags: ["Company"] }),
});

export type CompanyRouter = typeof companyRouter;
