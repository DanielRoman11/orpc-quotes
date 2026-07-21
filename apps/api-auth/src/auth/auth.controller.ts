import { Controller } from '@nestjs/common'
import { GrpcMethod } from '@nestjs/microservices'
import { AuthService } from './auth.service'
import type {
  GoogleUrlRequest,
  GoogleUrlResponse,
  ExchangeCodeRequest,
  AuthSessionResponse,
  SessionRequest,
  LoginRequest,
} from '@repo/protos/auth'

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @GrpcMethod('AuthService', 'GetGoogleAuthorizationUrl')
  getGoogleAuthorizationUrl(data: GoogleUrlRequest): GoogleUrlResponse {
    return this.authService.getGoogleAuthorizationUrl(data)
  }

  @GrpcMethod('AuthService', 'ExchangeGoogleCode')
  exchangeGoogleCode(data: ExchangeCodeRequest): Promise<AuthSessionResponse> {
    return this.authService.exchangeGoogleCode(data)
  }

  @GrpcMethod('AuthService', 'GetSession')
  getSession(data: SessionRequest): AuthSessionResponse {
    return this.authService.getSession(data.accessToken)
  }

  @GrpcMethod('AuthService', 'Login')
  login(data: LoginRequest): AuthSessionResponse {
    return this.authService.login(data)
  }
}
