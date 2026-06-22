import { Module } from '@nestjs/common'
import { AuthController } from './auth.controller'
import { AuthService } from './auth.service'
import { RequestContext } from '@/common/context'

@Module({
  controllers: [AuthController],
  providers: [AuthService, RequestContext],
  exports: [AuthService],
})
export class AuthModule {}
