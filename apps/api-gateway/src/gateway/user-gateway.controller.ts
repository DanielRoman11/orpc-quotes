import { Controller, Inject } from '@nestjs/common'
import { ClientGrpc } from '@nestjs/microservices'
import { Implement, implement } from '@orpc/nest'
import { contract } from '@repo/contract'

@Controller()
export class UserGatewayController {
  constructor(@Inject('USERS_GRPC_CLIENT') private clientGrpc: ClientGrpc) {}

  private grpcService() {
    return this.clientGrpc.getService('UserService') as Record<string, (input: any) => any>
  }

  @Implement(contract.user)
  user() {
    const svc = this.grpcService()
    return {
      current: implement(contract.user.current).handler(async ({ context }) => {
        return context.request.user as any
      }),
      list: implement(contract.user.list).handler(async ({ input }) => {
        const result = await (svc.findAll(input ?? {}) as any)
        return result.users as any
      }),
      image: implement(contract.user.image).handler(async ({ input }) => {
        const result = await (svc.findAll({ search: input.name }) as any)
        const user = result.users?.[0]
        return user?.picture ?? null
      }),
      updateRole: implement(contract.user.updateRole).handler(async ({ input }) => {
        return svc.updateRole(input) as any
      }),
    }
  }
}
