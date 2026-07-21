import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import * as Joi from 'joi'
import { LoggerModule } from 'nestjs-pino'
import { AuthModule } from './auth/auth.module'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        NODE_ENV: Joi.string().valid('development', 'production', 'test', 'local').default('local'),
        GRPC_PORT: Joi.number().port().default(50055),
        GOOGLE_OAUTH_CLIENT_ID: Joi.string().required(),
        GOOGLE_OAUTH_CLIENT_SECRET: Joi.string().required(),
        GOOGLE_OAUTH_REDIRECT_URI: Joi.string().uri().required(),
        AUTH_TOKEN_SECRET: Joi.string().min(32).required(),
        AUTH_ALLOWED_DOMAIN: Joi.string().default('hidroconsulting.com'),
      }),
    }),
    LoggerModule.forRootAsync({
      useFactory: (config: ConfigService) => ({
        pinoHttp: {
          level: config.get<string>('NODE_ENV') === 'production' ? 'info' : 'debug',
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
      }),
      inject: [ConfigService],
    }),
    AuthModule,
  ],
})
export class AppModule {}
