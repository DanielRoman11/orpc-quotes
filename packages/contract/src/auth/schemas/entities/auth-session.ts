import z from "zod";

import { AuthUserSchema } from "./auth-user.ts";

export const AuthSessionSchema = z.object({
  accessToken: z.string(),
  expiresAt: z.string().datetime(),
  user: AuthUserSchema,
});

export type AuthSession = z.infer<typeof AuthSessionSchema>;
