import { AuthUserSchema, type AuthUser } from "./entities/auth-user.ts";
import {
  AuthSessionSchema,
  type AuthSession,
} from "./entities/auth-session.ts";

export const AuthEntities = {
  user: AuthUserSchema,
  session: AuthSessionSchema,
} as const;

export type { AuthUser, AuthSession };
