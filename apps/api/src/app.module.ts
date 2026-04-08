import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClientModule } from './client/client.module';
import * as Joi from 'joi';
import { LoggerModule } from 'nestjs-pino';
import { QuoteModule } from './quote/quote.module';
import { OrderModule } from './order/order.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ProductModule } from './product/product.module';
import { MailModule } from './mail';
import { onError, ORPCError, ORPCModule } from '@orpc/nest';
import { experimental_RethrowHandlerPlugin as RethrowHandlerPlugin } from '@orpc/server/plugins';
import { AuthModule } from './auth/auth.module';
import { AuthGuard } from './auth/auth.guard';
import { UserModule } from './user/user.module';
import { REQUEST } from '@nestjs/core';
import { AuthUser } from '@repo/contract';

declare module '@orpc/nest' {
	interface ORPCGlobalContext {
		request: typeof REQUEST & { user?: AuthUser }
	}
}

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: [
        '.env.development.local',
        '.env.development',
        '.env',
        '.env.test',
      ],
      isGlobal: true,
      validationSchema: Joi.object({
        NODE_ENV: Joi.string()
          .valid('development', 'production', 'test', 'local')
          .default('local'),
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
      }),
    }),
    LoggerModule.forRoot({
      pinoHttp: {
        transport: {
          target: 'pino-pretty',
          options: {
            messageKey: 'message',
          },
        },
        messageKey: 'message',
      },
    }),
    TypeOrmModule.forRootAsync({
      useFactory: (config: ConfigService) => {
        const NODE_ENV = config.get<string>('NODE_ENV');
        const IS_PRODUCTION = NODE_ENV === 'production';
        return {
          type: 'postgres',
          url: config.get<string>('DATABASE_URL'),
          autoLoadEntities: true,
          synchronize: !IS_PRODUCTION,
          logging: !IS_PRODUCTION,
        };
      },
      inject: [ConfigService],
    }),
		ORPCModule.forRootAsync({ useFactory: (request: typeof REQUEST) => ({
			context: { request },
			interceptors: [
				onError((error) => {
					console.error(error);
				})
			],
			plugins: [
				new RethrowHandlerPlugin({
					filter: (error) => !(error instanceof ORPCError)
				})
			]
		}), inject: [REQUEST]}),
    ClientModule,
    QuoteModule,
    OrderModule,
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
