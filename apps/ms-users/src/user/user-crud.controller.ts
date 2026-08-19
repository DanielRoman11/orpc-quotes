import { Controller } from '@nestjs/common'
import { GrpcMethod } from '@nestjs/microservices'
import { UserService } from './user.service'
import { GRPC_USER_SERVICE } from '../common/grpc-services'
import type { FindByIdRequest, FindAllRequest, UserResponse, UserListResponse } from '@repo/protos/user'

@Controller()
export class UserCrudController {
  constructor(private readonly userService: UserService) {}

  @GrpcMethod(GRPC_USER_SERVICE, 'FindById')
  findById(data: FindByIdRequest): Promise<UserResponse> {
    return this.userService.findById(data)
  }

  @GrpcMethod(GRPC_USER_SERVICE, 'FindAll')
  findAll(data: FindAllRequest): Promise<UserListResponse> {
    return this.userService.findAll(data)
  }
}
