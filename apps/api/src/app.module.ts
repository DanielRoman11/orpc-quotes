import { Module, RequestMethod } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { APP_GUARD } from '@nestjs/core'
import { TypeOrmModule } from '@nestjs/typeorm'
import { ClientModule } from './client/client.module'
import * as Joi from 'joi'
import { Logger, LoggerModule } from 'nestjs-pino'
import { QuoteModule } from './quote/quote.module'
import { AppController } from './app.controller'
import { AppService } from './app.service'
import { ProductModule } from './product/product.module'
import { MailModule } from './mail'
import { onError, ORPCModule } from '@orpc/nest'
import { AuthModule } from './auth/auth.module'
import { AuthGuard } from './auth/auth.guard'
import { UserModule } from './user/user.module'
import { REQUEST } from '@nestjs/core'
import { AuthUser } from '@repo/contract'
import { FastifyRequest } from 'fastify/types/request'
import { safe } from './utils/common'

function isPlainObject(value: unknown): value is Record<PropertyKey, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

declare module '@orpc/nest' {
  interface ORPCGlobalContext {
    request: FastifyRequest & { user?: AuthUser }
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
        DATABASE_URL: Joi.string().required(),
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
            transport: {
              target: 'pino-pretty',
              options: {
                messageKey: 'message',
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
    TypeOrmModule.forRootAsync({
      useFactory: (config: ConfigService) => {
        const NODE_ENV = config.get<string>('NODE_ENV')
        const IS_PRODUCTION = NODE_ENV === 'production'
        return {
          type: 'postgres',
          url: config.get<string>('DATABASE_URL'),
          autoLoadEntities: true,
          synchronize: !IS_PRODUCTION,
          logging: false,
        }
      },
      inject: [ConfigService],
    }),
    ORPCModule.forRootAsync({
      useFactory: (request: FastifyRequest, logger: Logger) => ({
        context: { request },
        sendResponseInterceptors: [
          async ({ response, standardResponse, next }) => {
            if (
              standardResponse.status < 200 ||
              standardResponse.status >= 300 ||
              !(isPlainObject(standardResponse.body) || Array.isArray(standardResponse.body))
            ) {
              return next()
            }

            response.status(standardResponse.status)

            for (const [key, value] of Object.entries(standardResponse.headers)) {
              if (value !== undefined) {
                response.header(key, value)
              }
            }

            return standardResponse.body
          },
        ],
        interceptors: [
          onError((error, context) => {
            const [, path] = safe(() => JSON.stringify(context.path))
            logger.error(error, path)
          }),
        ],
      }),
      inject: [REQUEST, Logger],
    }),
    ClientModule,
    QuoteModule,
    ProductModule,
    MailModule,
    AuthModule,
    UserModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
  ],
})
export class AppModule {}
