import { Controller } from '@nestjs/common'
import { Implement, implement } from '@orpc/nest'
import { contract } from '@repo/contract'
import { AuthService } from './auth.service'
import { Public } from './public.decorator'

@Public()
@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Implement(contract.auth)
  auth() {
    return {
      googleUrl: implement(contract.auth.googleUrl).handler(async ({ input }) => {
        return this.authService.getGoogleAuthorizationUrl(input)
      }),

      exchangeGoogleCode: implement(contract.auth.exchangeGoogleCode).handler(async ({ input }) => {
        return this.authService.exchangeGoogleCode(input)
      }),

      getSession: implement(contract.auth.getSession).handler(async ({ input }) => {
        return this.authService.getSession(input.accessToken)
      }),

      login: implement(contract.auth.login).handler(async ({ input }) => {
        return this.authService.login(input)
      }),
    }
  }
}
