import { z } from "zod";

export const UserSchema = z.object({
  id: z.number(),
  email: z.string().email(),
  name: z.string(),
  picture: z.string().url().nullable(),
});

export type User = z.infer<typeof UserSchema>;
