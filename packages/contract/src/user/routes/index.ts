import { router } from "../../_lib/define.js";
import { profileRoutes } from "./profile.routes.js";
import { managementRoutes } from "./management.routes.js";

export const userRouter = router({
  ...profileRoutes,
  ...managementRoutes,
});

export type UserRouter = typeof userRouter;
