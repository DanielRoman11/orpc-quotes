import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import * as Joi from 'joi'
import { LoggerModule } from 'nestjs-pino'
import { DrizzleModule } from './db/drizzle.module'
import { ProductModule } from './product/product.module'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        NODE_ENV: Joi.string().valid('development', 'production', 'test', 'local').default('local'),
        GRPC_PORT: Joi.number().port().default(50053),
        DATABASE_URL: Joi.string().required(),
      }),
    }),
    DrizzleModule,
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
          timestamp: () => `,"time":"${Temporal.Now.instant().toJSON()}"`,
        },
      }),
      inject: [ConfigService],
    }),
    ProductModule,
  ],
})
export class AppModule {}
