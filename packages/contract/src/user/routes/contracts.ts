import { oc } from "@orpc/contract";
import z from "zod";

export const currentUserContract = oc.route({
  method: "GET",
  path: "/users/current",
  summary: "Get current authenticated user",
  tags: ["User"],
});

export const CreateAuthorInputSchema = z.object({
  id: z.number().positive().optional(),
  email: z.string().email(),
  name: z.string().min(3).max(30),
  picture: z.string().optional(),
});

export const listUsersContract = oc
  .input(
    z.object({
      search: z.string().optional(),
    }),
  )
  .route({
    method: "GET",
    path: "/users",
    summary: "List all users with optional search",
    tags: ["User"],
  });

export const getUserImageContract = oc
  .input(
    z.object({
      name: z.string(),
    }),
  )
  .route({
    method: "GET",
    path: "/users/image/{name}",
    summary: "Get user profile image URL by name",
    tags: ["User"],
  });
