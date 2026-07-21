import { join, dirname } from 'path'
import { NestFactory } from '@nestjs/core'
import { MicroserviceOptions, Transport } from '@nestjs/microservices'
import { AppModule } from './app.module'
import { Logger } from 'nestjs-pino'

async function bootstrap() {
  const protosDir = join(dirname(require.resolve('@repo/protos/package.json')), 'protos')

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
    bufferLogs: true,
    transport: Transport.GRPC,
    options: {
      package: 'auth',
      protoPath: join(protosDir, 'auth.proto'),
      url: `0.0.0.0:${process.env.GRPC_PORT ?? 50055}`,
      loader: { keepCase: true, longs: Number, enums: String, defaults: true, oneofs: true },
    },
  })

  app.useLogger(app.get(Logger))

  await app.listen()
}
bootstrap()
