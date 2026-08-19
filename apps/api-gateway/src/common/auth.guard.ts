import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { lastValueFrom } from 'rxjs'
import { GrpcService } from '../grpc/grpc.service'
import { IS_PUBLIC_KEY } from './public.decorator'

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly grpc: GrpcService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ])

    if (isPublic) {
      return true
    }

    const request = context.switchToHttp().getRequest()
    const token = this.extractToken(request)

    if (!token) {
      throw new UnauthorizedException('Missing authorization token')
    }

    try {
      const session = await lastValueFrom(this.grpc.auth.getSession({ accessToken: token }))
      request.user = session.user
      request.accessToken = token
      return true
    } catch {
      throw new UnauthorizedException('Invalid or expired token')
    }
  }

  private extractToken(request: { headers?: Record<string, unknown> }): string | undefined {
    const authorization = request.headers?.authorization as string | undefined
    if (!authorization) {
      return undefined
    }
    const parts = authorization.split(' ')
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return undefined
    }
    return parts[1]
  }
}
