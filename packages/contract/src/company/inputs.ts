import { z } from "zod";

export const CompanyInputs = {
  findAllInput: z.object({
    search: z.string().optional(),
    page: z.coerce.number().min(1).default(1),
    limit: z.coerce.number().min(1).max(100).default(10),
  }),
  findInput: z.object({
    id: z.coerce.number().int().min(1),
  }),
  createInput: z.object({
    name: z.string(),
    email: z.string().nullish(),
    phone: z.string().nullish(),
    address: z.string().nullish(),
  }),
  updateInput: z.object({
    id: z.coerce.number().int().min(1),
    name: z.string().optional(),
    email: z.string().nullish().optional(),
    phone: z.string().nullish().optional(),
    address: z.string().nullish().optional(),
  }),
  removeInput: z.object({
    id: z.coerce.number().int().min(1),
  }),
  createRoleInput: z.object({
    companyId: z.coerce.number().int().min(1),
    name: z.string().min(1),
    description: z.string().nullish(),
    permissionIds: z.array(z.number().int().min(1)).default([]),
  }),
  updateRoleInput: z.object({
    companyId: z.coerce.number().int().min(1),
    id: z.coerce.number().int().min(1),
    name: z.string().min(1).optional(),
    description: z.string().nullish().optional(),
    permissionIds: z.array(z.number().int().min(1)).optional(),
  }),
  findRoleInput: z.object({
    companyId: z.coerce.number().int().min(1),
    id: z.coerce.number().int().min(1),
  }),
  listRolesInput: z.object({
    companyId: z.coerce.number().int().min(1),
  }),
  removeRoleInput: z.object({
    companyId: z.coerce.number().int().min(1),
    id: z.coerce.number().int().min(1),
  }),
  addMemberInput: z.object({
    companyId: z.coerce.number().int().min(1),
    userId: z.coerce.number().int().min(1),
    roleId: z.coerce.number().int().min(1),
  }),
  updateMemberInput: z.object({
    companyId: z.coerce.number().int().min(1),
    userId: z.coerce.number().int().min(1),
    roleId: z.coerce.number().int().min(1),
  }),
  removeMemberInput: z.object({
    companyId: z.coerce.number().int().min(1),
    userId: z.coerce.number().int().min(1),
  }),
  listMembersInput: z.object({
    companyId: z.coerce.number().int().min(1),
  }),
  listPermissionsInput: z.object({
    resource: z.string().optional(),
  }),
} as const;

export type CompanyInputs = {
  [K in keyof typeof CompanyInputs]: z.infer<(typeof CompanyInputs)[K]>;
};
