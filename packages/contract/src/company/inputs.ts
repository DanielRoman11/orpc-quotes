import { z } from "zod";

export const CompanyInputs = {
  findAll: z.object({
    search: z.string().optional(),
    page:   z.coerce.number().min(1).default(1),
    limit:  z.coerce.number().min(1).max(100).default(10),
  }),
  find: z.object({
    id: z.coerce.number().int().min(1),
  }),
  create: z.object({
    name:    z.string(),
    email:   z.string().nullish(),
    phone:   z.string().nullish(),
    address: z.string().nullish(),
  }),
  update: z.object({
    id:      z.coerce.number().int().min(1),
    name:    z.string().optional(),
    email:   z.string().nullish().optional(),
    phone:   z.string().nullish().optional(),
    address: z.string().nullish().optional(),
  }),
  remove: z.object({
    id: z.coerce.number().int().min(1),
  }),
  createRole: z.object({
    companyId:     z.coerce.number().int().min(1),
    name:          z.string().min(1),
    description:   z.string().nullish(),
    permissionIds: z.array(z.number().int().min(1)).default([]),
  }),
  updateRole: z.object({
    companyId:     z.coerce.number().int().min(1),
    id:            z.coerce.number().int().min(1),
    name:          z.string().min(1).optional(),
    description:   z.string().nullish().optional(),
    permissionIds: z.array(z.number().int().min(1)).optional(),
  }),
  findRole: z.object({
    companyId: z.coerce.number().int().min(1),
    id:        z.coerce.number().int().min(1),
  }),
  listRoles: z.object({
    companyId: z.coerce.number().int().min(1),
  }),
  removeRole: z.object({
    companyId: z.coerce.number().int().min(1),
    id:        z.coerce.number().int().min(1),
  }),
  addMember: z.object({
    companyId: z.coerce.number().int().min(1),
    userId:    z.coerce.number().int().min(1),
    roleId:    z.coerce.number().int().min(1),
  }),
  updateMember: z.object({
    companyId: z.coerce.number().int().min(1),
    userId:    z.coerce.number().int().min(1),
    roleId:    z.coerce.number().int().min(1),
  }),
  removeMember: z.object({
    companyId: z.coerce.number().int().min(1),
    userId:    z.coerce.number().int().min(1),
  }),
  listMembers: z.object({
    companyId: z.coerce.number().int().min(1),
  }),
  listPermissions: z.object({
    resource: z.string().optional(),
  }),
} as const;

export type CompanyInputs = {
  [K in keyof typeof CompanyInputs]: z.infer<(typeof CompanyInputs)[K]>
};
