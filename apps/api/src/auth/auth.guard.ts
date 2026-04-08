import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { AuthService } from './auth.service'
import { IS_PUBLIC_KEY } from './public.decorator'
import { ORPCError } from '@orpc/server'
import { safe } from '@/utils/common'

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly authService: AuthService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ])

    if (isPublic) return true

    const request = context
      .switchToHttp()
      .getRequest<{ method?: string; headers: Record<string, string | undefined>; user?: any }>()

    if (request.method === 'OPTIONS') return true

    const authorizationHeader = request.headers.authorization
    const accessToken = this.extractBearerToken(authorizationHeader)

    const [user, userError] = safe(() => this.authService.getUserFromToken(accessToken))
    request.user = user
    if (userError) {
      throw new ORPCError('UNAUTHORIZED', {
        message: 'You are not authorized to perform this action',
        cause: userError,
      })
    }

    return true
  }

  private extractBearerToken(authorizationHeader?: string) {
    if (!authorizationHeader) {
      throw new ORPCError('UNAUTHORIZED', {
        message: 'Missing Authorization header',
      })
    }

    const [scheme, token] = authorizationHeader.split(' ')

    if (scheme !== 'Bearer' || !token) {
      throw new ORPCError('UNAUTHORIZED', {
        message: 'Invalid Authorization header',
      })
    }

    return token
  }
}
