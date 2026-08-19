import { z } from "zod/v4";
import type { UserResponse } from "@repo/protos";

export const RoleEntity = z.enum(["super_admin", "admin", "manager", "staff"]);

export const UserEntity = z.object({
  id: z.number(),
  email: z.email(),
  name: z.string(),
  role: RoleEntity,
  picture: z.preprocess(
    (value) => (value === "" ? null : value),
    z.url().nullable(),
  ),
});

export type UserEntityProto = UserResponse;
export type RoleEntity = z.infer<typeof RoleEntity>;
export type UserEntity = z.infer<typeof UserEntity>;
