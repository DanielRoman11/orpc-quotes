import { z } from "zod";

export const AuthInputs = {
  exchangeGoogleCode: z.object({
    code:        z.string().min(1),
    redirectUri: z.string().url().optional(),
  }),
  googleAuthUrl: z.object({
    redirectUri: z.string().url().optional(),
    state:       z.string().min(1).max(500).optional(),
    prompt:      z.string().min(1).max(50).optional(),
  }),
  login: z.object({
    email: z.string().email(),
  }),
  resolveSession: z.object({
    accessToken: z.string().min(1),
  }),
} as const;

export type AuthInputs = {
  [K in keyof typeof AuthInputs]: z.infer<(typeof AuthInputs)[K]>
};
