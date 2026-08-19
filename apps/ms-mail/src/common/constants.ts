import z from 'zod'

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test', 'local']).default('local'),
  GRPC_PORT: z.coerce.number().int().min(0).max(65535).default(50056),
  BREVO_KEY: z.string().min(1),
  BREVO_SENDER_NAME: z.string().optional(),
  BREVO_SENDER_EMAIL: z.string().email(),
})