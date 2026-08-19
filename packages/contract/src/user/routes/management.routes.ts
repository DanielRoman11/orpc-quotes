import { z } from "zod";
import { route } from "../../_lib/define.js";
import { UserInputs } from "../inputs.js";
import { UserEntity } from "../entities.js";

export const managementRoutes = {
  list: route({
    method: "GET",
    path: "/users",
    input: UserInputs.listUsersInput,
    output: z.array(UserEntity),
    tags: ["User"],
  }),
  updateRole: route({
    method: "PATCH",
    path: "/users/{userId}/role",
    input: UserInputs.updateRoleInput,
    output: UserEntity,
    tags: ["User"],
  }),
} as const;
