import { oc } from "@orpc/contract";
import { AuthInputs } from "../schemas.ts";

export const getGoogleAuthorizationUrlContract = oc
  .input(AuthInputs.googleAuthUrl)
  .route({
    method: "GET",
    path: "/auth/google",
    summary: "Builds the Google OAuth authorization URL",
    tags: ["Auth"],
  });

export const exchangeGoogleCodeContract = oc
  .input(AuthInputs.exchangeGoogleCode)
  .route({
    method: "POST",
    path: "/auth/google/exchange",
    summary: "Exchanges a Google OAuth code for an app session",
    tags: ["Auth"],
  });

export const getSessionContract = oc.input(AuthInputs.resolveSession).route({
  method: "POST",
  path: "/auth/session",
  summary: "Validates an issued app session token",
  tags: ["Auth"],
});
