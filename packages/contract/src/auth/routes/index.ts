import { router } from "../../_lib/define.js";
import { authRoutes } from "./auth.routes.js";

export const authRouter = router({
  ...authRoutes,
});

export type AuthRouter = typeof authRouter;
