import {
  ExchangeGoogleCodeInputSchema,
  type ExchangeGoogleCodeInput,
} from "./inputs/exchange-google-code.ts";
import {
  GoogleAuthUrlInputSchema,
  type GoogleAuthUrlInput,
} from "./inputs/google-auth-url.ts";
import {
  ResolveSessionInputSchema,
  type ResolveSessionInput,
} from "./inputs/resolve-session.ts";

export const AuthInputs = {
  exchangeGoogleCode: ExchangeGoogleCodeInputSchema,
  googleAuthUrl: GoogleAuthUrlInputSchema,
  resolveSession: ResolveSessionInputSchema,
} as const;

export type {
  ExchangeGoogleCodeInput,
  GoogleAuthUrlInput,
  ResolveSessionInput,
};
