import { join, dirname } from 'path'
import { NestFactory } from '@nestjs/core'
import { MicroserviceOptions, Transport } from '@nestjs/microservices'
import { AppModule } from './app.module'
import { Logger } from 'nestjs-pino'
import { GrpcLogInterceptor } from './common/grpc-log.interceptor'

async function bootstrap() {
  const protosDir = join(dirname(require.resolve('@repo/protos/package.json')), 'protos')

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
    bufferLogs: true,
    transport: Transport.GRPC,
    options: {
      package: 'product',
      protoPath: join(protosDir, 'product.proto'),
      url: `0.0.0.0:${process.env.GRPC_PORT ?? 50053}`,
      loader: { keepCase: true, longs: Number, enums: String, defaults: true, oneofs: true },
    },
  })

  app.useLogger(app.get(Logger))

  app.useGlobalInterceptors(new GrpcLogInterceptor())

  await app.listen()
}
bootstrap()
