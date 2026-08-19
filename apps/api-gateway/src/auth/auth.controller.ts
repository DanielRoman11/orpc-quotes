import { Body, Controller, Get, Post, Query } from '@nestjs/common'
import { GrpcService } from '../grpc/grpc.service'
import { Public } from '../common/public.decorator'
import { lastValueFrom } from 'rxjs'

@Controller('auth')
export class AuthController {
  constructor(private readonly grpc: GrpcService) {}

  @Public()
  @Get('google')
  googleAuthUrl(
    @Query('redirectUri') redirectUri?: string,
    @Query('state') state?: string,
    @Query('prompt') prompt?: string,
  ) {
    return lastValueFrom(this.grpc.auth.getGoogleAuthorizationUrl({ redirectUri, state, prompt }))
  }

  @Public()
  @Post('google/exchange')
  exchangeGoogleCode(@Body() body: { code: string; redirectUri?: string }) {
    return lastValueFrom(
      this.grpc.auth.exchangeGoogleCode({ code: body.code, redirectUri: body.redirectUri }),
    )
  }

  @Public()
  @Post('session')
  resolveSession(@Body() body: { accessToken: string }) {
    return lastValueFrom(this.grpc.auth.getSession({ accessToken: body.accessToken }))
  }

  @Public()
  @Post('login')
  login(@Body() body: { email: string }) {
    return lastValueFrom(this.grpc.auth.login({ email: body.email }))
  }
}
