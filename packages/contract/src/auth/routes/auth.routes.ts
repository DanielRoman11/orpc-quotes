import { route } from "../../_lib/define.js";
import { AuthInputs } from "../inputs.js";

export const authRoutes = {
  googleUrl: route({
    method: "GET",
    path: "/auth/google",
    input: AuthInputs.googleAuthUrlInput,
    tags: ["Auth"],
  }),
  exchangeGoogleCode: route({
    method: "POST",
    path: "/auth/google/exchange",
    input: AuthInputs.exchangeGoogleCodeInput,
    tags: ["Auth"],
  }),
  getSession: route({
    method: "POST",
    path: "/auth/session",
    input: AuthInputs.resolveSessionInput,
    tags: ["Auth"],
  }),
  login: route({
    method: "POST",
    path: "/request/auth/login",
    input: AuthInputs.loginInput,
    tags: ["Auth"],
  }),
} as const;
