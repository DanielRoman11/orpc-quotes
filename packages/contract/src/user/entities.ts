import { z } from "zod/v4";

export const RoleEntity = z.enum(["super_admin", "admin", "manager", "staff"]);

export const UserEntity = z.object({
  id:      z.number(),
  email:   z.string().email(),
  name:    z.string(),
  role:    RoleEntity,
  picture: z.preprocess(
    (value) => (value === "" ? null : value),
    z.string().url().nullable(),
  ),
});

export type RoleEntity = z.infer<typeof RoleEntity>;
export type UserEntity = z.infer<typeof UserEntity>;
