import { z } from "zod";

export const AuthInputs = {
  exchangeGoogleCodeInput: z.object({
    code: z.string().min(1),
    redirectUri: z.url().optional(),
  }),
  googleAuthUrlInput: z.object({
    redirectUri: z.url().optional(),
    state: z.string().min(1).max(500).optional(),
    prompt: z.string().min(1).max(50).optional(),
  }),
  loginInput: z.object({
    email: z.email(),
  }),
  resolveSessionInput: z.object({
    accessToken: z.string().min(1),
  }),
} as const;

export type AuthInputs = {
  [K in keyof typeof AuthInputs]: z.infer<(typeof AuthInputs)[K]>;
};
