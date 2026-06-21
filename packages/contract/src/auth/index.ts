import { route, router } from "../_lib/define.js";
import { AuthInputs } from "./inputs.js";

export const authRouter = router({
  googleUrl:          route({ method: "GET",    path: "/auth/google",          input: AuthInputs.googleAuthUrl,       tags: ["Auth"] }),
  exchangeGoogleCode: route({ method: "POST",   path: "/auth/google/exchange", input: AuthInputs.exchangeGoogleCode,  tags: ["Auth"] }),
  getSession:         route({ method: "POST",   path: "/auth/session",         input: AuthInputs.resolveSession,      tags: ["Auth"] }),
  login:              route({ method: "POST",   path: "/request/auth/login",   input: AuthInputs.login,               tags: ["Auth"] }),
});

export type AuthRouter = typeof authRouter;
