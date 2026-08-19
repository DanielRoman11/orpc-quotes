import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { LoggerModule } from 'nestjs-pino'
import { Temporal } from '@js-temporal/polyfill'
import { DrizzleModule } from './db/drizzle.module'
import { ProductModule } from './product/product.module'
import { envSchema } from './common/constants'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: (config: Record<string, unknown>) => envSchema.parse(config),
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
