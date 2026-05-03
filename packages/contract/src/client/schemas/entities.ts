import { ClientSchema, type Client } from "./entities/client.ts";
import { PersonTypeSchema, type PersonType } from "./entities/person-type.ts";

export const ClientEntities = {
  client: ClientSchema,
  personType: PersonTypeSchema,
} as const;

export type { Client, PersonType };
