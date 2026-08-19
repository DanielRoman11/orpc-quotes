import { Module } from '@nestjs/common'
import { GrpcModule } from '../grpc/grpc.module'
import { ClientMsController } from './client.controller'

@Module({
  imports: [GrpcModule],
  controllers: [ClientMsController],
})
export class ClientsMsModule {}
