import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import * as Joi from 'joi'
import { LoggerModule } from 'nestjs-pino'
import { MailModule } from './mail/mail.module'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        NODE_ENV: Joi.string().valid('development', 'production', 'test', 'local').default('local'),
        GRPC_PORT: Joi.number().port().default(50056),
        BREVO_KEY: Joi.string().required(),
        BREVO_SENDER_NAME: Joi.string().optional(),
        BREVO_SENDER_EMAIL: Joi.string().email().required(),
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
    MailModule,
  ],
})
export class AppModule {}
