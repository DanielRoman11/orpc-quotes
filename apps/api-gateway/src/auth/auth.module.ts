import { Module } from '@nestjs/common'
import { GrpcModule } from '../grpc/grpc.module'
import { AuthController } from './auth.controller'

@Module({
  imports: [GrpcModule],
  controllers: [AuthController],
})
export class AuthMsModule {}
