import { join, dirname } from 'path'
import { Module } from '@nestjs/common'
import { ClientsModule, Transport } from '@nestjs/microservices'
import { GrpcService } from './grpc.service'
import { authMetadataInterceptor } from './auth-metadata.interceptor'

const protosDir = join(dirname(require.resolve('@repo/protos/package.json')), 'protos')

const loader = { keepCase: true, longs: Number, enums: String, defaults: true, oneofs: false }

const channelOptions = { interceptors: [authMetadataInterceptor] } as any

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'AUTH_PACKAGE',
        transport: Transport.GRPC,
        options: { package: 'auth', protoPath: join(protosDir, 'auth.proto'), url: process.env.AUTH_GRPC_URL ?? 'localhost:50055', loader, channelOptions },
      },
      {
        name: 'USERS_PACKAGE',
        transport: Transport.GRPC,
        options: { package: 'user', protoPath: join(protosDir, 'user.proto'), url: process.env.USERS_GRPC_URL ?? 'localhost:50051', loader, channelOptions },
      },
      {
        name: 'CLIENTS_PACKAGE',
        transport: Transport.GRPC,
        options: { package: 'client', protoPath: join(protosDir, 'client.proto'), url: process.env.CLIENTS_GRPC_URL ?? 'localhost:50052', loader, channelOptions },
      },
      {
        name: 'PRODUCTS_PACKAGE',
        transport: Transport.GRPC,
        options: { package: 'product', protoPath: join(protosDir, 'product.proto'), url: process.env.PRODUCTS_GRPC_URL ?? 'localhost:50053', loader, channelOptions },
      },
      {
        name: 'QUOTES_PACKAGE',
        transport: Transport.GRPC,
        options: { package: 'quote', protoPath: join(protosDir, 'quote.proto'), url: process.env.QUOTES_GRPC_URL ?? 'localhost:50054', loader, channelOptions },
      },
      {
        name: 'MAIL_PACKAGE',
        transport: Transport.GRPC,
        options: { package: 'mail', protoPath: join(protosDir, 'mail.proto'), url: process.env.MAIL_GRPC_URL ?? 'localhost:50056', loader, channelOptions },
      },
    ]),
  ],
  providers: [GrpcService],
  exports: [GrpcService],
})
export class GrpcModule {}
