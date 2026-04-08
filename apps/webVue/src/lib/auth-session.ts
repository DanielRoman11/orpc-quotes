import type { AuthSession, AuthUser } from '@repo/contract'

const SESSION_STORAGE_KEY = 'auth.session'




function isBrowser() {
  return typeof window !== 'undefined'
}

export function normalizeAuthorName(value: string) {
  return value.trim().toLocaleLowerCase()
}



export function getStoredSession() {
  if (!isBrowser()) return null

  const raw = window.localStorage.getItem(SESSION_STORAGE_KEY)
  if (!raw) return null

  try {
    return JSON.parse(raw) as AuthSession
  } catch {
    window.localStorage.removeItem(SESSION_STORAGE_KEY)
    return null
  }
}

export function getStoredAccessToken() {
  return getStoredSession()?.accessToken ?? null
}







export function persistSession(session: AuthSession) {
  if (!isBrowser()) return

  window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session))

}

export function clearPersistedSession() {
  if (!isBrowser()) return
  window.localStorage.removeItem(SESSION_STORAGE_KEY)
}
