import type { AuthUserEntity } from '@repo/contract'

export interface AuthedRequest extends Request {
  user?: AuthUserEntity
}

export type GoogleTokenResponse = {
  access_token?: string
  expires_in?: number
  id_token?: string
  error?: string
  error_description?: string
}

export type GoogleUserInfoResponse = {
  sub?: string
  email?: string
  email_verified?: boolean
  name?: string
  given_name?: string
  family_name?: string
  picture?: string
  hd?: string
}

export type SessionPayload = {
  sub: string
  email: string
  name: string
  givenName: string | null
  familyName: string | null
  picture: string | null
  domain: string
  companyId: number
  iat: number
  exp: number
}
