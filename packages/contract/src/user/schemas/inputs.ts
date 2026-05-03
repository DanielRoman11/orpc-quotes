import {
  CreateAuthorInputSchema,
  type CreateAuthorInput,
} from "./inputs/create-author.ts";
import {
  GetUserImageInputSchema,
  type GetUserImageInput,
} from "./inputs/get-user-image.ts";
import {
  ListUsersInputSchema,
  type ListUsersInput,
} from "./inputs/list-users.ts";

export const UserInputs = {
  createAuthor: CreateAuthorInputSchema,
  listUsers: ListUsersInputSchema,
  getUserImage: GetUserImageInputSchema,
} as const;

export type { CreateAuthorInput, ListUsersInput, GetUserImageInput };
