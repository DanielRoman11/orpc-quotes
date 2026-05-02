import { z } from "zod";

import { PersonTypeSchema } from "../entities/person-type.ts";

export const UpdateClientInputSchema = z.object({
  id: z.coerce.number().int().min(1),
  companyName: z.string().optional(),
  email: z.string().nullish().optional(),
  address: z.string().nullish().optional(),
  city: z.string().nullish().optional(),
  contact: z.string().nullish().optional(),
  phoneNumber: z.string().nullish().optional(),
  taxId: z.string().nullish().optional(),
  personType: PersonTypeSchema.optional(),
});

export type UpdateClientInput = z.infer<typeof UpdateClientInputSchema>;
