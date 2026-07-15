import { route } from "../../_lib/define.js";
import { UserInputs } from "../inputs.js";

export const profileRoutes = {
  current: route({ method: "GET", path: "/users/current", tags: ["User"] }),
  image: route({
    method: "GET",
    path: "/users/image/{name}",
    input: UserInputs.getUserImageInput,
    tags: ["User"],
  }),
} as const;
