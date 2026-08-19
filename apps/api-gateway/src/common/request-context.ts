import { AsyncLocalStorage } from 'async_hooks'
import { Observable } from 'rxjs'

export interface RequestUser {
  id: string
  email: string
  name: string
  givenName?: string | null
  familyName?: string | null
  picture?: string | null
  domain: string
  companyId: number
  accessToken: string
}

export interface RequestContextStore {
  user: RequestUser
}

const als = new AsyncLocalStorage<RequestContextStore>()

function wrapObservable<T>(source: Observable<T>): Observable<T> {
  const captured = als.getStore()

  if (!captured) {
    return source
  }

  return new Observable<T>(subscriber => {
    const sub = als.run(captured, () => {
      return source.subscribe({
        next: value => subscriber.next(value),
        error: error => subscriber.error(error),
        complete: () => subscriber.complete(),
      })
    })
    subscriber.add(sub)
  })
}

export const RequestContext = {
  run<R>(store: RequestContextStore, fn: () => R): R {
    return als.run(store, fn)
  },

  getStore(): RequestContextStore | undefined {
    return als.getStore()
  },

  getUser(): RequestUser | undefined {
    return als.getStore()?.user
  },

  wrapObservable,
}
