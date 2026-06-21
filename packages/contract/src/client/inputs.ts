import { z } from "zod";
import { PersonTypeEntity } from "./entities.js";

export const ClientInputs = {
  findAll: z.object({
    search: z.string().optional(),
    page:   z.coerce.number().min(1).default(1),
    limit:  z.coerce.number().min(1).max(100).default(10),
  }),
  find: z.object({
    id: z.coerce.number().int().min(1),
  }),
  create: z.object({
    id:          z.number().positive().optional(),
    companyName: z.string(),
    email:       z.string().nullish(),
    address:     z.string().nullish(),
    city:        z.string().nullish(),
    contact:     z.string().nullish(),
    phoneNumber: z.string().nullish(),
    taxId:       z.string().nullish(),
    personType:  PersonTypeEntity.default("company"),
  }),
  update: z.object({
    id:          z.coerce.number().int().min(1),
    companyName: z.string().optional(),
    email:       z.string().nullish().optional(),
    address:     z.string().nullish().optional(),
    city:        z.string().nullish().optional(),
    contact:     z.string().nullish().optional(),
    phoneNumber: z.string().nullish().optional(),
    taxId:       z.string().nullish().optional(),
    personType:  PersonTypeEntity.optional(),
  }),
  remove: z.object({
    id: z.coerce.number().int().min(1),
  }),
  suggestions: z.object({
    companyName: z.string().min(1),
  }),
} as const;

export type ClientInputs = {
  [K in keyof typeof ClientInputs]: z.infer<(typeof ClientInputs)[K]>
};
