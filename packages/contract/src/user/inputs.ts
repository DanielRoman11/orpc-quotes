import { z } from "zod/v4";
import { RoleEntity } from "./entities.js";

export const UserInputs = {
  createAuthorInput: z.object({
    id: z.number().positive().optional(),
    email: z.email(),
    name: z.string().min(3).max(30),
    picture: z.string().optional(),
  }),
  listUsersInput: z.object({
    search: z.string().optional(),
    page: z.coerce.number().min(1).default(1),
    limit: z.coerce.number().min(1).max(100).default(10),
  }),
  getUserImageInput: z.object({
    name: z.string().min(1),
  }),
  updateRoleInput: z.object({
    userId: z.coerce.number().int().min(1),
    role: RoleEntity,
  }),
} as const;

export type UserInputs = {
  [K in keyof typeof UserInputs]: z.infer<(typeof UserInputs)[K]>;
};
