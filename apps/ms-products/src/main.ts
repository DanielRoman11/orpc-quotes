import { join, dirname } from 'path'
import { NestFactory } from '@nestjs/core'
import { MicroserviceOptions, Transport } from '@nestjs/microservices'
import { AppModule } from './app.module'
import { Logger } from 'nestjs-pino'
import { GrpcLogInterceptor } from './common/grpc-log.interceptor'
import { GrpcUserInterceptor } from './common/user-context.interceptor'
import { GrpcExceptionFilter } from './common/grpc-exception.filter'

async function bootstrap() {
  const protosDir = join(dirname(require.resolve('@repo/protos/package.json')), 'protos')

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
    bufferLogs: true,
    transport: Transport.GRPC,
    options: {
      package: 'product',
      protoPath: join(protosDir, 'product.proto'),
      url: `0.0.0.0:${process.env.GRPC_PORT ?? 50053}`,
      loader: { keepCase: true, longs: Number, enums: String, defaults: true, oneofs: false },
    },
  })

  app.useLogger(app.get(Logger))
  app.flushLogs()
  app.useGlobalInterceptors(new GrpcLogInterceptor(), new GrpcUserInterceptor())
  app.useGlobalFilters(new GrpcExceptionFilter())

  await app.listen()
}
bootstrap()
