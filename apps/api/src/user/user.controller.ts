import { Controller, Logger } from '@nestjs/common'
import { Implement, implement } from '@orpc/nest'
import { contract } from '@repo/contract'
import { UserService } from './user.service'

@Controller()
export class UserController {
  private readonly logger = new Logger(UserController.name)
  constructor(private readonly userService: UserService) {}

  @Implement(contract.user)
  user() {
    return {
      current: implement(contract.user.current).handler(async ({ context }) => {
        return context.request.user
      }),

      list: implement(contract.user.list).handler(async ({ input }) => {
        return this.userService.findAll(input?.search)
      }),

      image: implement(contract.user.image).handler(async ({ input }) => {
        const user = await this.userService.findByName(input.name)
        return user?.picture || null
      }),

      updateRole: implement(contract.user.updateRole).handler(async ({ input }) => {
        return this.userService.updateRole(input)
      }),
    }
  }
}
