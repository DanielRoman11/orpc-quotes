import { z } from "zod/v4";
import { RoleEntity } from "./entities.js";

export const UserInputs = {
  createAuthor: z.object({
    id:      z.number().positive().optional(),
    email:   z.string().email(),
    name:    z.string().min(3).max(30),
    picture: z.string().optional(),
  }),
  listUsers: z.object({
    search: z.string().optional(),
    page:   z.coerce.number().min(1).default(1),
    limit:  z.coerce.number().min(1).max(100).default(10),
  }),
  getUserImage: z.object({
    name: z.string().min(1),
  }),
  updateRole: z.object({
    userId: z.coerce.number().int().min(1),
    role:   RoleEntity,
  }),
} as const;

export type UserInputs = {
  [K in keyof typeof UserInputs]: z.infer<(typeof UserInputs)[K]>
};
