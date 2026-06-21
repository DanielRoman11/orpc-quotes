import { z } from "zod";

export const PersonTypeEntity = z.enum(["individual", "company"]);

export const ClientEntity = z.object({
  id:          z.number(),
  companyName: z.string(),
  email:       z.string().nullish(),
  address:     z.string().nullish(),
  city:        z.string().nullish(),
  contact:     z.string().nullish(),
  phoneNumber: z.string().nullish(),
  taxId:       z.string().nullish(),
  personType:  PersonTypeEntity.default("company"),
});

export type PersonTypeEntity = z.infer<typeof PersonTypeEntity>;
export type ClientEntity     = z.infer<typeof ClientEntity>;
