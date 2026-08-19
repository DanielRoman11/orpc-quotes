import { Module } from '@nestjs/common'
import { UserCrudController } from './user-crud.controller'
import { UserAuthController } from './user-auth.controller'
import { UserService } from './user.service'

@Module({
  controllers: [UserCrudController, UserAuthController],
  providers: [UserService],
  exports: [UserService],
})
export class UserModule {}
