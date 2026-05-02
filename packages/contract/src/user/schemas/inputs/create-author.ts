import z from "zod";

export const CreateAuthorInputSchema = z.object({
  id: z.number().positive().optional(),
  email: z.string().email(),
  name: z.string().min(3).max(30),
  picture: z.string().optional(),
});

export type CreateAuthorInput = z.infer<typeof CreateAuthorInputSchema>;
