import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { AuthService } from './auth.service'
import { IS_PUBLIC_KEY } from './public.decorator'
import { RequestContext } from '@/common/context'
import { safe } from '@/utils/common'

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly authService: AuthService,
    private readonly ctx: RequestContext,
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
    if (userError) throw new UnauthorizedException('You are not authorized to perform this action')

    request.user = user
    this.ctx.populate(user, user.id, user.companyId)

    return true
  }

  private extractBearerToken(authorizationHeader?: string) {
    if (!authorizationHeader) throw new UnauthorizedException('Missing Authorization header')

    const [scheme, token] = authorizationHeader.split(' ')

    if (scheme !== 'Bearer' || !token)
      throw new UnauthorizedException('Invalid Authorization header')

    return token
  }
}
