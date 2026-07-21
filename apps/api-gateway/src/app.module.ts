import { Module, RequestMethod } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import * as Joi from 'joi'
import { Logger, LoggerModule } from 'nestjs-pino'
import { CommonModule } from './common/common.module'
import { onError, ORPCError, ORPCModule } from '@orpc/nest'
import { AuthGuard } from './auth/auth.guard'
import { REQUEST } from '@nestjs/core'
import { AuthUserEntity } from '@repo/contract'
import { FastifyRequest } from 'fastify/types/request'
import { safe } from './utils/common'
import { ValidationError } from '@orpc/server'
import { ClientsModule } from '@nestjs/microservices'
import { GRPC_CLIENTS } from './gateway/grpc-clients'
import { AuthGatewayController } from './gateway/auth-gateway.controller'
import { ClientGatewayController } from './gateway/client-gateway.controller'
import { ProductGatewayController } from './gateway/product-gateway.controller'
import { UserGatewayController } from './gateway/user-gateway.controller'
import { QuoteGatewayController } from './gateway/quote-gateway.controller'

declare module '@orpc/nest' {
  interface ORPCGlobalContext {
    request: FastifyRequest & { user?: AuthUserEntity }
  }
}

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: ['.env.development.local', '.env.development', '.env', '.env.test'],
      isGlobal: true,
      validationSchema: Joi.object({
        NODE_ENV: Joi.string().valid('development', 'production', 'test', 'local').default('local'),
        PORT: Joi.number().port().default(3000),
        BREVO_KEY: Joi.string().required(),
        BREVO_SENDER_NAME: Joi.string().optional(),
        BREVO_SENDER_EMAIL: Joi.string().required(),
        GOOGLE_OAUTH_CLIENT_ID: Joi.string().required(),
        GOOGLE_OAUTH_CLIENT_SECRET: Joi.string().required(),
        GOOGLE_OAUTH_REDIRECT_URI: Joi.string().uri().required(),
        AUTH_TOKEN_SECRET: Joi.string().min(32).required(),
        AUTH_ALLOWED_DOMAIN: Joi.string().default('hidroconsulting.com'),
        GOOGLE_SERVICE_ACCOUNT_EMAIL: Joi.string().email().required(),
        GOOGLE_PRIVATE_KEY: Joi.string().required(),
        GOOGLE_DRIVE_FOLDER_ID: Joi.string().required(),
      }),
    }),
    LoggerModule.forRootAsync({
      useFactory: (config: ConfigService) => {
        const IS_PRODUCTION = config.get<string>('NODE_ENV') === 'production'
        return {
          pinoHttp: {
            level: IS_PRODUCTION ? 'info' : 'debug',
            customSuccessMessage: (req, res) => {
              const icon = res.statusCode >= 400 ? '✗' : '✓'
              return `${icon} ${req.method} ${req.url} → ${res.statusCode}, (ms)`
            },
            customLogLevel: (_, res) => {
              if (res.statusCode >= 500) return 'error'
              if (res.statusCode >= 400) return 'warn'
              return 'info'
            },
            transport: {
              target: 'pino-pretty',
              options: {
                colorize: true,
                ignore: 'pid,hostname,req',
                translateTime: 'yyyy-mm-dd HH:MM:ss',
                singleLine: true,
                messageKey: 'message',
                levelFirst: true,
              },
            },
            messageKey: 'message',
            timestamp: () => `,"time":"${new Date().toISOString()}"`,
          },
          exclude: [{ method: RequestMethod.ALL, path: 'check' }],
        }
      },
      inject: [ConfigService],
    }),
    ORPCModule.forRootAsync({
      useFactory: (request: FastifyRequest, logger: Logger) => ({
        context: { request },
        sendResponseInterceptors: [
          async ({ response, standardResponse }) => {
            response.status(standardResponse.status)
            for (const [key, value] of Object.entries(standardResponse.headers)) {
              if (value !== undefined) response.header(key, value)
            }
            return standardResponse.body
          },
        ],
        interceptors: [
          onError((error, context) => {
            const [, path] = safe(() => JSON.stringify(context.path))
            logger.error(error, path)
            if (
              error instanceof ORPCError &&
              error.cause instanceof ValidationError &&
              error.cause.issues
            ) {
              console.log('VALIDATION ISSUES:', JSON.stringify(error.cause.issues, null, 2))
            }
          }),
        ],
      }),
      inject: [REQUEST, Logger],
    }),
    ClientsModule.register(GRPC_CLIENTS),
    CommonModule,
  ],
  controllers: [
    AuthGatewayController,
    ClientGatewayController,
    ProductGatewayController,
    UserGatewayController,
    QuoteGatewayController,
  ],
  providers: [
    AuthGuard,
  ],
})
export class AppModule {}
