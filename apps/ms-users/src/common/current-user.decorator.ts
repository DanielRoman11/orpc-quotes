import { createParamDecorator, ExecutionContext } from '@nestjs/common'
import { getCurrentUser, type MicroserviceUser } from './user-context.interceptor'

export const CurrentUser = createParamDecorator(
  (_: unknown, _ctx: ExecutionContext): MicroserviceUser | undefined => {
    return getCurrentUser()
  },
)
