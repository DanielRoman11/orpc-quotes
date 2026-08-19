import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common'
import { AsyncLocalStorage } from 'async_hooks'
import { Observable } from 'rxjs'

export interface MicroserviceUser {
  id: string
  email: string
  name: string
  companyId: number
  domain: string
}

const als = new AsyncLocalStorage<{ user: MicroserviceUser }>()

export function getCurrentUser(): MicroserviceUser | undefined {
  return als.getStore()?.user
}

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

@Injectable()
export class GrpcUserInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const metadata = context.getArgByIndex(1) as undefined | { get(key: string): string[] }

    if (!metadata) {
      return next.handle()
    }

    const userId = metadata.get('x-user-id')?.[0]
    if (!userId) {
      return next.handle()
    }

    const user: MicroserviceUser = {
      id: userId,
      email: metadata.get('x-user-email')?.[0] ?? '',
      name: metadata.get('x-user-name')?.[0] ?? '',
      companyId: parseInt(metadata.get('x-user-company-id')?.[0] ?? '1', 10),
      domain: metadata.get('x-user-domain')?.[0] ?? '',
    }

    return wrapObservable(als.run({ user }, () => next.handle()))
  }
}
