import { oc } from "@orpc/contract";
import {
  GetUserImageInputSchema,
  ListUsersInputSchema,
} from "../schemas/index.ts";

export const currentUserContract = oc.route({
  method: "GET",
  path: "/users/current",
  summary: "Get current authenticated user",
  tags: ["User"],
});

export const listUsersContract = oc.input(ListUsersInputSchema).route({
  method: "GET",
  path: "/users",
  summary: "List all users with optional search",
  tags: ["User"],
});

export const getUserImageContract = oc.input(GetUserImageInputSchema).route({
  method: "GET",
  path: "/users/image/{name}",
  summary: "Get user profile image URL by name",
  tags: ["User"],
});
