import { z } from "zod";

import { PersonTypeSchema } from "../entities/person-type.ts";

export const CreateClientInputSchema = z.object({
  id: z.number().positive().optional(),
  companyName: z.string(),
  email: z.string().nullish(),
  address: z.string().nullish(),
  city: z.string().nullish(),
  contact: z.string().nullish(),
  phoneNumber: z.string().nullish(),
  taxId: z.string().nullish(),
  personType: PersonTypeSchema.default("company"),
});

export type CreateClientInput = z.infer<typeof CreateClientInputSchema>;
