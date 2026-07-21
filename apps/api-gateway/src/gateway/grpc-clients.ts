import { join, dirname } from 'path'
import { Transport, type ClientProviderOptions } from '@nestjs/microservices'

const protosDir = join(dirname(require.resolve('@repo/protos/package.json')), 'protos')

export const GRPC_CLIENTS: ClientProviderOptions[] = [
  {
    name: 'AUTH_GRPC_CLIENT',
    transport: Transport.GRPC,
    options: {
      package: 'auth',
      protoPath: join(protosDir, 'auth.proto'),
      url: process.env.AUTH_GRPC_URL ?? 'localhost:50055',
      loader: { keepCase: true, longs: Number, enums: String, defaults: true, oneofs: true },
    },
  },
  {
    name: 'MAIL_GRPC_CLIENT',
    transport: Transport.GRPC,
    options: {
      package: 'mail',
      protoPath: join(protosDir, 'mail.proto'),
      url: process.env.MAIL_GRPC_URL ?? 'localhost:50056',
      loader: { keepCase: true, longs: Number, enums: String, defaults: true, oneofs: true },
    },
  },
  {
    name: 'USERS_GRPC_CLIENT',
    transport: Transport.GRPC,
    options: {
      package: 'user',
      protoPath: join(protosDir, 'user.proto'),
      url: process.env.USERS_GRPC_URL ?? 'localhost:50051',
      loader: { keepCase: true, longs: Number, enums: String, defaults: true, oneofs: true },
    },
  },
  {
    name: 'CLIENTS_GRPC_CLIENT',
    transport: Transport.GRPC,
    options: {
      package: 'client',
      protoPath: join(protosDir, 'client.proto'),
      url: process.env.CLIENTS_GRPC_URL ?? 'localhost:50052',
      loader: { keepCase: true, longs: Number, enums: String, defaults: true, oneofs: true },
    },
  },
  {
    name: 'PRODUCTS_GRPC_CLIENT',
    transport: Transport.GRPC,
    options: {
      package: 'product',
      protoPath: join(protosDir, 'product.proto'),
      url: process.env.PRODUCTS_GRPC_URL ?? 'localhost:50053',
      loader: { keepCase: true, longs: Number, enums: String, defaults: true, oneofs: true },
    },
  },
  {
    name: 'QUOTES_GRPC_CLIENT',
    transport: Transport.GRPC,
    options: {
      package: 'quote',
      protoPath: join(protosDir, 'quote.proto'),
      url: process.env.QUOTES_GRPC_URL ?? 'localhost:50054',
      loader: { keepCase: true, longs: Number, enums: String, defaults: true, oneofs: true },
    },
  },
]
