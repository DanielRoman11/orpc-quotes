import z from 'zod'

export const CONNECTION_RETRIES = 3
export const CONNECTION_RETRY_DELAY_MS = 1000

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test', 'local']).default('local'),
  GRPC_PORT: z.coerce.number().int().min(0).max(65535).default(50051),
  DATABASE_URL: z.string().min(1),
})
