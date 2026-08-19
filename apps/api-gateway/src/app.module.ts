import { Module } from '@nestjs/common'
import { APP_GUARD, APP_INTERCEPTOR, APP_FILTER } from '@nestjs/core'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { z } from 'zod'
import { LoggerModule } from 'nestjs-pino'
import { createLoggerConfig } from '@repo/common'
import { AppController } from './app.controller'
import { AppService } from './app.service'
import { GrpcModule } from './grpc/grpc.module'
import { AuthGuard } from './common/auth.guard'
import { UserContextInterceptor } from './common/user-context.interceptor'
import { GrpcExceptionFilter } from './common/grpc-exception.filter'
import { AuthMsModule } from './auth/auth.module'
import { ClientsMsModule } from './client/client.module'

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test', 'local']).default('local'),
  PORT: z.coerce.number().int().min(0).max(65535).default(3000),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  AUTH_GRPC_URL: z.string().default('localhost:50055'),
  USERS_GRPC_URL: z.string().default('localhost:50051'),
  CLIENTS_GRPC_URL: z.string().default('localhost:50052'),
  PRODUCTS_GRPC_URL: z.string().default('localhost:50053'),
  QUOTES_GRPC_URL: z.string().default('localhost:50054'),
  MAIL_GRPC_URL: z.string().default('localhost:50056'),
})

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: (config: Record<string, unknown>) => envSchema.parse(config),
    }),
    LoggerModule.forRootAsync({
      useFactory: (config: ConfigService) => createLoggerConfig(config),
      inject: [ConfigService],
    }),
    GrpcModule,
    AuthMsModule,
    ClientsMsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_INTERCEPTOR, useClass: UserContextInterceptor },
    { provide: APP_FILTER, useClass: GrpcExceptionFilter },
  ],
})
export class AppModule {}
