import { z } from "zod";

import { PersonTypeSchema } from "./person-type.ts";

export const ClientSchema = z.object({
  id: z.number(),
  companyName: z.string(),
  email: z.string().nullish(),
  address: z.string().nullish(),
  city: z.string().nullish(),
  contact: z.string().nullish(),
  phoneNumber: z.string().nullish(),
  taxId: z.string().nullish(),
  personType: PersonTypeSchema.default("company"),
});

export type Client = z.infer<typeof ClientSchema>;
