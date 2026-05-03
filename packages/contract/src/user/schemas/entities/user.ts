import { z } from "zod/v4";

export const UserSchema = z.object({
  id: z.number(),
  email: z.string().email(),
  name: z.string(),
  // Some rows store empty string instead of NULL.
  picture: z.preprocess(
    (value) => (value === "" ? null : value),
    z.string().url().nullable(),
  ),
});

export type User = z.infer<typeof UserSchema>;
