import z from "zod";

export const AuthUserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string(),
  givenName: z.string().nullish(),
  familyName: z.string().nullish(),
  picture: z.string().url().nullish(),
  domain: z.string(),
});

export type AuthUser = z.infer<typeof AuthUserSchema>;
