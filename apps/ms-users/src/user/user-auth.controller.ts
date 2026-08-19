import { Controller } from '@nestjs/common'
import { GrpcMethod } from '@nestjs/microservices'
import { UserService } from './user.service'
import { GRPC_USER_SERVICE } from '../common/grpc-services'
import type { FindOrCreateRequest, UpdateRoleRequest, UserResponse } from '@repo/protos/user'

@Controller()
export class UserAuthController {
  constructor(private readonly userService: UserService) {}

  @GrpcMethod(GRPC_USER_SERVICE, 'FindOrCreate')
  findOrCreate(data: FindOrCreateRequest): Promise<UserResponse> {
    return this.userService.findOrCreate(data)
  }

  @GrpcMethod(GRPC_USER_SERVICE, 'UpdateRole')
  updateRole(data: UpdateRoleRequest): Promise<UserResponse> {
    return this.userService.updateRole(data)
  }
}
