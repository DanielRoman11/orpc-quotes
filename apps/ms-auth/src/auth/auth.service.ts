import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { RpcException } from '@nestjs/microservices'
import { createHmac, timingSafeEqual } from 'node:crypto'
import type {
  GoogleUrlRequest,
  GoogleUrlResponse,
  ExchangeCodeRequest,
  AuthSessionResponse,
  LoginRequest,
} from '@repo/protos/auth'
import type { GoogleTokenResponse, GoogleUserInfoResponse, SessionPayload } from './types'

@Injectable()
export class AuthService {
  private readonly googleClientId: string
  private readonly googleClientSecret: string
  private readonly defaultRedirectUri: string
  private readonly tokenSecret: string
  private readonly allowedDomain: string
  private readonly sessionDurationSeconds = 60 * 60 * 8

  constructor(configService: ConfigService) {
    this.googleClientId = configService.getOrThrow('GOOGLE_OAUTH_CLIENT_ID')
    this.googleClientSecret = configService.getOrThrow('GOOGLE_OAUTH_CLIENT_SECRET')
    this.defaultRedirectUri = configService.getOrThrow('GOOGLE_OAUTH_REDIRECT_URI')
    this.tokenSecret = configService.getOrThrow('AUTH_TOKEN_SECRET')
    this.allowedDomain = configService.getOrThrow('AUTH_ALLOWED_DOMAIN').toLowerCase()
  }

  getGoogleAuthorizationUrl(input: GoogleUrlRequest): GoogleUrlResponse {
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

    if (input.state) params.set('state', input.state)

    return {
      authorizationUrl: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
      state: input.state ?? null,
    }
  }

  async exchangeGoogleCode(input: ExchangeCodeRequest): Promise<AuthSessionResponse> {
    const redirectUri = input.redirectUri ?? this.defaultRedirectUri
    const tokenResponse = await this.fetchGoogleToken(input.code, redirectUri)
    const googleAccessToken = tokenResponse.access_token

    if (!googleAccessToken) {
      throw new RpcException({ code: 16, message: 'Google did not return an access token' })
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

    return { accessToken, expiresAt: new Date(expiresAtSeconds * 1000).toISOString(), user }
  }

  getSession(accessToken: string): AuthSessionResponse {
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

  login(input: LoginRequest): AuthSessionResponse {
    const email = input.email.toLowerCase()
    const domain = this.extractDomain(email)

    if (domain !== this.allowedDomain) {
      throw new RpcException({
        code: 7,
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
      user: {
        id,
        email,
        name,
        givenName: name,
        familyName: null,
        picture: null,
        domain,
        companyId: 1,
      },
    }
  }

  private async fetchGoogleToken(code: string, redirectUri: string) {
    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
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
      throw new RpcException({
        code: 16,
        message: json.error_description ?? json.error ?? 'Google code exchange failed',
      })
    }

    return json
  }

  private async fetchGoogleUser(googleAccessToken: string) {
    const response = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { authorization: `Bearer ${googleAccessToken}` },
    })

    const json = (await response.json()) as GoogleUserInfoResponse

    if (!response.ok) {
      throw new RpcException({ code: 16, message: 'Unable to fetch Google user profile' })
    }

    return json
  }

  private toAuthUser(googleUser: GoogleUserInfoResponse) {
    if (!googleUser.sub || !googleUser.email || !googleUser.name) {
      throw new RpcException({
        code: 16,
        message: 'Google profile is missing required user fields',
      })
    }

    if (!googleUser.email_verified) {
      throw new RpcException({ code: 7, message: 'Only verified Google accounts are allowed' })
    }

    const emailDomain = this.extractDomain(googleUser.email)
    const hostedDomain = googleUser.hd?.toLowerCase()

    if (
      emailDomain !== this.allowedDomain ||
      (hostedDomain && hostedDomain !== this.allowedDomain)
    ) {
      throw new RpcException({
        code: 7,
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

  verifySession(accessToken: string): SessionPayload {
    const [encodedHeader, encodedPayload, encodedSignature] = accessToken.split('.')

    if (!encodedHeader || !encodedPayload || !encodedSignature) {
      throw new RpcException({ code: 16, message: 'Invalid session token format' })
    }

    const expectedSignature = this.createSignature(`${encodedHeader}.${encodedPayload}`)
    const actualSignature = this.base64UrlDecode(encodedSignature)

    if (
      expectedSignature.length !== actualSignature.length ||
      !timingSafeEqual(expectedSignature, actualSignature)
    ) {
      throw new RpcException({ code: 16, message: 'Invalid session token signature' })
    }

    const payload = JSON.parse(
      this.base64UrlDecode(encodedPayload).toString('utf8'),
    ) as SessionPayload
    const now = Math.floor(Date.now() / 1000)

    if (payload.exp <= now) {
      throw new RpcException({ code: 16, message: 'Session token has expired' })
    }

    if (
      payload.domain !== this.allowedDomain ||
      this.extractDomain(payload.email) !== this.allowedDomain
    ) {
      throw new RpcException({
        code: 7,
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
      throw new RpcException({ code: 16, message: 'Invalid Google account email' })
    }
    return parts[1]
  }
}
