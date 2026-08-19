import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common'
import { Observable } from 'rxjs'
import { RequestContext } from './request-context'

@Injectable()
export class UserContextInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<{
      user?: { id: string; email: string; name: string; givenName?: string | null; familyName?: string | null; picture?: string | null; domain: string; companyId: number }
      accessToken?: string
    }>()
    const user = request.user

    if (!user) {
      return next.handle()
    }

    return RequestContext.wrapObservable(
      RequestContext.run(
        {
          user: {
            ...user,
            accessToken: request.accessToken ?? '',
          },
        },
        () => next.handle(),
      ),
    )
  }
}
