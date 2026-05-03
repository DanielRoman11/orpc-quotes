import {
  ClientSuggestionsInputSchema,
  type ClientSuggestionsInput,
} from "./inputs/client-suggestions.ts";
import {
  CreateClientInputSchema,
  type CreateClientInput,
} from "./inputs/create-client.ts";
import {
  FindClientInputSchema,
  type FindClientInput,
} from "./inputs/find-client.ts";
import {
  RemoveClientInputSchema,
  type RemoveClientInput,
} from "./inputs/remove-client.ts";
import {
  UpdateClientInputSchema,
  type UpdateClientInput,
} from "./inputs/update-client.ts";

export const ClientInputs = {
  create: CreateClientInputSchema,
  update: UpdateClientInputSchema,
  find: FindClientInputSchema,
  remove: RemoveClientInputSchema,
  suggestions: ClientSuggestionsInputSchema,
} as const;

export type {
  CreateClientInput,
  UpdateClientInput,
  FindClientInput,
  RemoveClientInput,
  ClientSuggestionsInput,
};
