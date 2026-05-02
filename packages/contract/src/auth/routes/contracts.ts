import { oc } from "@orpc/contract";
import {
  ExchangeGoogleCodeInputSchema,
  GoogleAuthUrlInputSchema,
  ResolveSessionInputSchema,
} from "../schemas/index.ts";

export const getGoogleAuthorizationUrlContract = oc
  .input(GoogleAuthUrlInputSchema)
  .route({
    method: "GET",
    path: "/auth/google",
    summary: "Builds the Google OAuth authorization URL",
    tags: ["Auth"],
  });

export const exchangeGoogleCodeContract = oc
  .input(ExchangeGoogleCodeInputSchema)
  .route({
    method: "POST",
    path: "/auth/google/exchange",
    summary: "Exchanges a Google OAuth code for an app session",
    tags: ["Auth"],
  });

export const getSessionContract = oc.input(ResolveSessionInputSchema).route({
  method: "POST",
  path: "/auth/session",
  summary: "Validates an issued app session token",
  tags: ["Auth"],
});
