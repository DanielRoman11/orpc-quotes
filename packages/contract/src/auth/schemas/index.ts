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

export const GoogleAuthUrlInputSchema = z.object({
  redirectUri: z.string().url().optional(),
  state: z.string().min(1).max(500).optional(),
  prompt: z.string().min(1).max(50).optional(),
});
export type GoogleAuthUrlInput = z.infer<typeof GoogleAuthUrlInputSchema>;

export const GoogleAuthUrlSchema = z.object({
  authorizationUrl: z.string().url(),
  state: z.string().nullish(),
});

export const ExchangeGoogleCodeInputSchema = z.object({
  code: z.string().min(1),
  redirectUri: z.string().url().optional(),
});
export type ExchangeGoogleCodeInput = z.infer<
  typeof ExchangeGoogleCodeInputSchema
>;

export const AuthSessionSchema = z.object({
  accessToken: z.string(),
  expiresAt: z.string().datetime(),
  user: AuthUserSchema,
});
export type AuthSession = z.infer<typeof AuthSessionSchema>;

export const ResolveSessionInputSchema = z.object({
  accessToken: z.string().min(1),
});
export type ResolveSessionInput = z.infer<typeof ResolveSessionInputSchema>;
