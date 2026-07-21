import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'
import { IS_PUBLIC_KEY } from './public.decorator'
import { safe } from '@/utils/common'
import { createHmac, timingSafeEqual } from 'node:crypto'
import type { AuthUserEntity } from '@repo/contract'

@Injectable()
export class AuthGuard implements CanActivate {
  private get tokenSecret() {
    return process.env.AUTH_TOKEN_SECRET!
  }

  private get allowedDomain() {
    return process.env.AUTH_ALLOWED_DOMAIN!.toLowerCase()
  }

  canActivate(context: ExecutionContext): boolean {
    const isPublic =
      Reflect.getMetadata(IS_PUBLIC_KEY, context.getHandler()) ??
      Reflect.getMetadata(IS_PUBLIC_KEY, context.getClass())
    if (isPublic) return true

    const request = context
      .switchToHttp()
      .getRequest<{ method?: string; headers: Record<string, string | undefined>; user?: any }>()

    if (request.method === 'OPTIONS') return true

    const authorizationHeader = request.headers.authorization
    const accessToken = this.extractBearerToken(authorizationHeader)

    const [user, userError] = safe(() => this.getUserFromToken(accessToken))
    if (userError) {
      throw new UnauthorizedException('You are not authorized to perform this action')
    }

    request.user = user

    return true
  }

  private getUserFromToken(accessToken: string): AuthUserEntity {
    const payload = this.verifySession(accessToken)
    return {
      id: payload.sub,
      email: payload.email,
      name: payload.name,
      givenName: payload.givenName,
      familyName: payload.familyName,
      picture: payload.picture,
      domain: payload.domain,
      companyId: payload.companyId,
    }
  }

  private verifySession(accessToken: string) {
    const [encodedHeader, encodedPayload, encodedSignature] = accessToken.split('.')

    if (!encodedHeader || !encodedPayload || !encodedSignature) {
      throw new Error('Invalid session token format')
    }

    const expectedSignature = this.createSignature(`${encodedHeader}.${encodedPayload}`)
    const actualSignature = this.base64UrlDecode(encodedSignature)

    if (
      expectedSignature.length !== actualSignature.length ||
      !timingSafeEqual(expectedSignature, actualSignature)
    ) {
      throw new Error('Invalid session token signature')
    }

    const payload = JSON.parse(this.base64UrlDecode(encodedPayload).toString('utf8')) as any
    const now = Math.floor(Date.now() / 1000)

    if (payload.exp <= now) {
      throw new Error('Session token has expired')
    }

    if (
      payload.domain !== this.allowedDomain ||
      this.extractDomain(payload.email) !== this.allowedDomain
    ) {
      throw new Error(`Only @${this.allowedDomain} accounts are allowed`)
    }

    return payload
  }

  private createSignature(value: string) {
    return createHmac('sha256', this.tokenSecret).update(value).digest()
  }

  private base64UrlDecode(value: string) {
    const normalized = value.replace(/-/g, '+').replace(/_/g, '/')
    const padding = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4))
    return Buffer.from(`${normalized}${padding}`, 'base64')
  }

  private extractDomain(email: string) {
    const parts = email.toLowerCase().split('@')
    if (parts.length !== 2 || !parts[1]) throw new Error('Invalid email')
    return parts[1]
  }

  private extractBearerToken(authorizationHeader?: string) {
    if (!authorizationHeader) throw new UnauthorizedException('Missing Authorization header')
    const [scheme, token] = authorizationHeader.split(' ')
    if (scheme !== 'Bearer' || !token)
      throw new UnauthorizedException('Invalid Authorization header')
    return token
  }
}
