import { z } from "zod/v4";
import { route } from "../../_lib/define.js";
import { CompanyInputs } from "../inputs.js";
import { CompanyEntity } from "../entities.js";

export const permissionRoutes = {
  listPermissions: route({
    method: "GET",
    path: "/permission",
    input: CompanyInputs.listPermissionsInput,
    output: z.array(CompanyEntity),
    tags: ["Company"],
  }),
} as const;
