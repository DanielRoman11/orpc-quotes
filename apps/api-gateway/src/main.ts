import { NestFactory } from '@nestjs/core'
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify'
import { AppModule } from './app.module'
import { Logger } from 'nestjs-pino'
import { ValidationPipe } from '@nestjs/common'
import { apiReference } from '@scalar/nestjs-api-reference'
import { OpenAPIGenerator } from '@orpc/openapi'
import { ZodToJsonSchemaConverter } from '@orpc/zod/zod4'
import { contract } from '@repo/contract'
import { LoggerErrorInterceptor } from 'nestjs-pino'
import fastifyMultipart from '@fastify/multipart'
import { AuthGuard } from './auth/auth.guard'

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ logger: false, disableRequestLogging: true }),
    {
      bodyParser: false,
      bufferLogs: true,
    },
  )
  await app.register(fastifyMultipart, {
    limits: {
      files: 1,
      fileSize: 10 * 1024 * 1024, // (<cantidad> * 1024 * 1024) en MB
    },
  })
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
    }),
  )
  app.useLogger(app.get(Logger))
  app.useGlobalGuards(app.get(AuthGuard))
  app.useGlobalInterceptors(new LoggerErrorInterceptor())
  app.enableCors({ origin: 'http://localhost:5173', methods: '*' })

  const generator = new OpenAPIGenerator({
    schemaConverters: [new ZodToJsonSchemaConverter()],
  })
  const spec = await generator.generate(contract, {
    info: {
      title: 'Quotes API',
      version: '1.0',
      description: 'The Quotes API endpoints documentation',
    },
  })

  app.use(
    '/reference',
    apiReference({
      withFastify: true,
      content: spec,
      favicon: 'http://localhost:5173/favicon.ico',
    }),
  )

  await app.listen(process.env.PORT ?? 3000, '0.0.0.0')
}
void bootstrap()
