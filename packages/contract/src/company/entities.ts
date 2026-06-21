import { z } from "zod";

export const CompanyEntity = z.object({
  id:      z.number(),
  name:    z.string(),
  email:   z.string().nullish(),
  phone:   z.string().nullish(),
  address: z.string().nullish(),
});

export const CompanyUserEntity = z.object({
  companyId: z.number(),
  userId:    z.number(),
  roleId:    z.number(),
});

export const PermissionEntity = z.object({
  id:          z.number(),
  resource:    z.string(),
  action:      z.string(),
  name:        z.string(),
  description: z.string().nullish(),
});

export const CompanyRoleEntity = z.object({
  id:          z.number(),
  companyId:   z.number(),
  name:        z.string(),
  description: z.string().nullish(),
  isSystem:    z.boolean(),
});

export const RolePermissionEntity = z.object({
  roleId:       z.number(),
  permissionId: z.number(),
});

export type CompanyEntity         = z.infer<typeof CompanyEntity>;
export type CompanyUserEntity     = z.infer<typeof CompanyUserEntity>;
export type PermissionEntity      = z.infer<typeof PermissionEntity>;
export type CompanyRoleEntity     = z.infer<typeof CompanyRoleEntity>;
export type RolePermissionEntity  = z.infer<typeof RolePermissionEntity>;
