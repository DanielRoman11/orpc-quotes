import { z } from "zod";

export const AuthUserEntity = z.object({
  id:         z.string(),
  email:      z.string().email(),
  name:       z.string(),
  givenName:  z.string().nullish(),
  familyName: z.string().nullish(),
  picture:    z.string().url().nullish(),
  domain:     z.string(),
  companyId:  z.number().int().default(1),
});

export const AuthSessionEntity = z.object({
  accessToken: z.string(),
  expiresAt:   z.string().datetime(),
  user:        AuthUserEntity,
});

export type AuthUserEntity    = z.infer<typeof AuthUserEntity>;
export type AuthSessionEntity = z.infer<typeof AuthSessionEntity>;
