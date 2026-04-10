import { z } from "zod/v4";

export const UserSchema = z.object({
  id: z.number(),
  email: z.string().email(),
  name: z.string(),
  picture: z.string().url().nullable(),
});

export type User = z.infer<typeof UserSchema>;
