import { z } from "zod";
import { route, router } from "../_lib/define.js";
import { UserInputs }    from "./inputs.js";
import { UserEntity }    from "./entities.js";

export const userRouter = router({
  current:    route({ method: "GET",    path: "/users/current",                                  tags: ["User"] }),
  list:       route({ method: "GET",    path: "/users",              input: UserInputs.listUsers,    output: z.array(UserEntity), tags: ["User"] }),
  image:      route({ method: "GET",    path: "/users/image/{name}", input: UserInputs.getUserImage,                                tags: ["User"] }),
  updateRole: route({ method: "PATCH",  path: "/users/{userId}/role", input: UserInputs.updateRole, output: UserEntity,          tags: ["User"] }),
});

export type UserRouter = typeof userRouter;
