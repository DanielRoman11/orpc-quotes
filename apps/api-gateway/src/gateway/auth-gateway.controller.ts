import { Controller, Inject } from '@nestjs/common'
import { ClientGrpc } from '@nestjs/microservices'
import { Implement, implement } from '@orpc/nest'
import { contract } from '@repo/contract'
import { Public } from '../auth/public.decorator'
import { lastValueFrom } from 'rxjs'

@Public()
@Controller()
export class AuthGatewayController {
  constructor(@Inject('AUTH_GRPC_CLIENT') private clientGrpc: ClientGrpc) {}

  private grpcService() {
    return this.clientGrpc.getService('AuthService') as Record<string, (input: any) => any>
  }

  @Implement(contract.auth)
  auth() {
    const svc = this.grpcService()
    return {
      googleUrl: implement(contract.auth.googleUrl).handler(async ({ input }) => {
        return svc.getGoogleAuthorizationUrl(input) as any
      }),
      exchangeGoogleCode: implement(contract.auth.exchangeGoogleCode).handler(async ({ input }) => {
        return svc.exchangeGoogleCode(input) as any
      }),
      getSession: implement(contract.auth.getSession).handler(async ({ input }) => {
        return svc.getSession({ accessToken: input.accessToken }) as any
      }),
      login: implement(contract.auth.login).handler(async ({ input }) => {
        return lastValueFrom(svc.login(input))
      }),
    }
  }
}
