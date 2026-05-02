import z from "zod";

export const ListUsersInputSchema = z.object({
  search: z.string().optional(),
});

export type ListUsersInput = z.infer<typeof ListUsersInputSchema>;
