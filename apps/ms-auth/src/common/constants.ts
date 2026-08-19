import z from 'zod'

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test', 'local']).default('local'),
  GRPC_PORT: z.coerce.number().int().min(0).max(65535).default(50055),
  GOOGLE_OAUTH_CLIENT_ID: z.string().min(1),
  GOOGLE_OAUTH_CLIENT_SECRET: z.string().min(1),
  GOOGLE_OAUTH_REDIRECT_URI: z.string().url(),
  AUTH_TOKEN_SECRET: z.string().min(32),
  AUTH_ALLOWED_DOMAIN: z.string().default('hidroconsulting.com'),
})