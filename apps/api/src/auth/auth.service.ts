import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { ORPCError } from '@orpc/server'
import { createHmac, timingSafeEqual } from 'node:crypto'
import type {
  AuthSessionEntity,
  AuthUserEntity,
  AuthInputs,
} from '@repo/contract'
import { GoogleTokenResponse, GoogleUserInfoResponse, SessionPayload } from './auth.types'

@Injectable()
export class AuthService {
  private readonly googleClientId: string
  private readonly googleClientSecret: string
  private readonly defaultRedirectUri: string
  private readonly tokenSecret: string
  private readonly allowedDomain: string
  private readonly sessionDurationSeconds = 60 * 60 * 8

  constructor(private readonly configService: ConfigService) {
    this.googleClientId = this.getEnv('GOOGLE_OAUTH_CLIENT_ID')
    this.googleClientSecret = this.getEnv('GOOGLE_OAUTH_CLIENT_SECRET')
    this.defaultRedirectUri = this.getEnv('GOOGLE_OAUTH_REDIRECT_URI')
    this.tokenSecret = this.getEnv('AUTH_TOKEN_SECRET')
    this.allowedDomain = this.getEnv('AUTH_ALLOWED_DOMAIN').toLowerCase()
  }

  getGoogleAuthorizationUrl(input: AuthInputs['googleAuthUrl']) {
    const redirectUri = input.redirectUri ?? this.defaultRedirectUri
    const params = new URLSearchParams({
      client_id: this.googleClientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      access_type: 'offline',
      include_granted_scopes: 'true',
      hd: this.allowedDomain,
      prompt: input.prompt ?? 'select_account',
    })

    if (input.state) {
      params.set('state', input.state)
    }

    return {
      authorizationUrl: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
      state: input.state ?? null,
    }
  }

  async exchangeGoogleCode(input: AuthInputs['exchangeGoogleCode']): Promise<AuthSessionEntity> {
    const redirectUri = input.redirectUri ?? this.defaultRedirectUri
    const tokenResponse = await this.fetchGoogleToken(input.code, redirectUri)
    const googleAccessToken = tokenResponse.access_token

    if (!googleAccessToken) {
      throw new ORPCError('UNAUTHORIZED', {
        message: 'Google did not return an access token',
      })
    }

    const googleUser = await this.fetchGoogleUser(googleAccessToken)
    const user = this.toAuthUser(googleUser)
    const now = Math.floor(Date.now() / 1000)
    const expiresAtSeconds = now + this.sessionDurationSeconds
    const accessToken = this.signSession({
      sub: user.id,
      email: user.email,
      name: user.name,
      givenName: user.givenName ?? null,
      familyName: user.familyName ?? null,
      picture: user.picture ?? null,
      domain: user.domain,
      companyId: user.companyId,
      iat: now,
      exp: expiresAtSeconds,
    })

    return {
      accessToken,
      expiresAt: new Date(expiresAtSeconds * 1000).toISOString(),
      user,
    }
  }

  getSession(accessToken: string): AuthSessionEntity {
    const payload = this.verifySession(accessToken)
    return {
      accessToken,
      expiresAt: new Date(payload.exp * 1000).toISOString(),
      user: {
        id: payload.sub,
        email: payload.email,
        name: payload.name,
        givenName: payload.givenName,
        familyName: payload.familyName,
        picture: payload.picture,
        domain: payload.domain,
        companyId: payload.companyId,
      },
    }
  }

  getUserFromToken(accessToken: string): AuthUserEntity {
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

  login(input: AuthInputs['login']): AuthSessionEntity {
    const email = input.email.toLowerCase()
    const domain = this.extractDomain(email)

    if (domain !== this.allowedDomain) {
      throw new ORPCError('FORBIDDEN', {
        message: `Only '@${this.allowedDomain}' accounts are allowed`,
      })
    }

    const [name] = email.split('@')
    const now = Math.floor(Date.now() / 1000)
    const expiresAtSeconds = now + this.sessionDurationSeconds
    const id = `dev-${email.replace(/[^a-z0-9]/g, '-')}`

    const accessToken = this.signSession({
      sub: id,
      email,
      name,
      givenName: name,
      familyName: null,
      picture: null,
      domain,
      companyId: 1,
      iat: now,
      exp: expiresAtSeconds,
    })

    return {
      accessToken,
      expiresAt: new Date(expiresAtSeconds * 1000).toISOString(),
      user: { id, email, name, givenName: name, familyName: null, picture: null, domain, companyId: 1 },
    }
  }

  createUnauthorizedError(message: string) {
    return new ORPCError('UNAUTHORIZED', { message })
  }

  private async fetchGoogleToken(code: string, redirectUri: string) {
    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'content-type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        code,
        client_id: this.googleClientId,
        client_secret: this.googleClientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    })

    const json = (await response.json()) as GoogleTokenResponse

    if (!response.ok) {
      throw new ORPCError('UNAUTHORIZED', {
        message: json.error_description ?? json.error ?? 'Google code exchange failed',
      })
    }

    return json
  }

  private async fetchGoogleUser(googleAccessToken: string) {
    const response = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: {
        authorization: `Bearer ${googleAccessToken}`,
      },
    })

    const json = (await response.json()) as GoogleUserInfoResponse

    if (!response.ok) {
      throw new ORPCError('UNAUTHORIZED', {
        message: 'Unable to fetch Google user profile',
      })
    }

    return json
  }

  private toAuthUser(googleUser: GoogleUserInfoResponse): AuthUserEntity {
    if (!googleUser.sub || !googleUser.email || !googleUser.name) {
      throw new ORPCError('UNAUTHORIZED', {
        message: 'Google profile is missing required user fields',
      })
    }

    if (!googleUser.email_verified) {
      throw new ORPCError('FORBIDDEN', {
        message: 'Only verified Google accounts are allowed',
      })
    }

    const emailDomain = this.extractDomain(googleUser.email)
    const hostedDomain = googleUser.hd?.toLowerCase()

    if (
      emailDomain !== this.allowedDomain ||
      (hostedDomain && hostedDomain !== this.allowedDomain)
    ) {
      throw new ORPCError('FORBIDDEN', {
        message: `Only '@${this.allowedDomain}' accounts are allowed`,
      })
    }

    return {
      id: googleUser.sub,
      email: googleUser.email,
      name: googleUser.name,
      givenName: googleUser.given_name ?? null,
      familyName: googleUser.family_name ?? null,
      picture: googleUser.picture ?? null,
      domain: this.allowedDomain,
      companyId: 1,
    }
  }

  private signSession(payload: SessionPayload) {
    const header = { alg: 'HS256', typ: 'JWT' }
    const encodedHeader = this.base64UrlEncode(JSON.stringify(header))
    const encodedPayload = this.base64UrlEncode(JSON.stringify(payload))
    const signature = this.base64UrlEncode(
      this.createSignature(`${encodedHeader}.${encodedPayload}`),
    )

    return `${encodedHeader}.${encodedPayload}.${signature}`
  }

  private verifySession(accessToken: string): SessionPayload {
    const [encodedHeader, encodedPayload, encodedSignature] = accessToken.split('.')

    if (!encodedHeader || !encodedPayload || !encodedSignature) {
      throw new ORPCError('UNAUTHORIZED', { message: 'Invalid session token format' })
    }

    const expectedSignature = this.createSignature(`${encodedHeader}.${encodedPayload}`)
    const actualSignature = this.base64UrlDecode(encodedSignature)

    if (
      expectedSignature.length !== actualSignature.length ||
      !timingSafeEqual(expectedSignature, actualSignature)
    ) {
      throw new ORPCError('UNAUTHORIZED', { message: 'Invalid session token signature' })
    }

    const payload = JSON.parse(
      this.base64UrlDecode(encodedPayload).toString('utf8'),
    ) as SessionPayload
    const now = Math.floor(Date.now() / 1000)

    if (payload.exp <= now) {
      throw new ORPCError('UNAUTHORIZED', { message: 'Session token has expired' })
    }

    if (
      payload.domain !== this.allowedDomain ||
      this.extractDomain(payload.email) !== this.allowedDomain
    ) {
      throw new ORPCError('FORBIDDEN', {
        message: `Only @${this.allowedDomain} accounts are allowed`,
      })
    }

    return payload
  }

  private createSignature(value: string) {
    return createHmac('sha256', this.tokenSecret).update(value).digest()
  }

  private base64UrlEncode(value: string | Buffer) {
    return Buffer.from(value)
      .toString('base64')
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
  }

  private base64UrlDecode(value: string) {
    const normalized = value.replace(/-/g, '+').replace(/_/g, '/')
    const padding = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4))
    return Buffer.from(`${normalized}${padding}`, 'base64')
  }

  private extractDomain(email: string) {
    const parts = email.toLowerCase().split('@')

    if (parts.length !== 2 || !parts[1]) {
      throw new ORPCError('UNAUTHORIZED', { message: 'Invalid Google account email' })
    }

    return parts[1]
  }

  private getEnv(key: string) {
    const value = this.configService.get<string>(key)

    if (!value) {
      throw new ORPCError('INTERNAL_SERVER_ERROR', {
        message: `Missing required environment variable ${key}`,
      })
    }

    return value
  }
}
