import { UserSchema, type User } from "./entities/user.ts";

export const UserEntities = {
  user: UserSchema,
} as const;

export type { User };
