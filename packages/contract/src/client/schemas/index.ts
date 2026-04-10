import { z } from "zod";

export const PersonTypeSchema = z.enum(["Natural", "Juridica"]);
export type PersonType = z.infer<typeof PersonTypeSchema>;

export const ClientSchema = z.object({
  id: z.number(),
  companyName: z.string(),
  email: z.string().nullish(),
  contact: z.string().nullish(),
  phoneNumber: z.string().nullish(),
  personType: PersonTypeSchema.default("Juridica"),
});
export type Client = z.infer<typeof ClientSchema>;

export const CreateClientInputSchema = z.object({
  id: z.number().positive().optional(),
  companyName: z.string(),
  email: z.string().nullish(),
  contact: z.string().nullish(),
  phoneNumber: z.string().nullish(),
  personType: PersonTypeSchema.default("Juridica"),
});
export type CreateClientInput = z.infer<typeof CreateClientInputSchema>;

export const UpdateClientInputSchema = z.object({
  id: z.coerce.number().int().min(1),
  companyName: z.string().optional(),
  email: z.string().nullish().optional(),
  contact: z.string().nullish().optional(),
  phoneNumber: z.string().nullish().optional(),
  personType: PersonTypeSchema.optional(),
});
export type UpdateClientInput = z.infer<typeof UpdateClientInputSchema>;
