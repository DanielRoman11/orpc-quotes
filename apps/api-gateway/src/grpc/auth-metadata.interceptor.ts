import { Interceptor, RequesterBuilder, InterceptingCall, Metadata } from '@grpc/grpc-js'
import { RequestContext } from '../common/request-context'

export const authMetadataInterceptor: Interceptor = (options, nextCall) => {
  const requester = new RequesterBuilder()
    .withStart((metadata, listener, next) => {
      const ctx = RequestContext.getStore()
      if (ctx?.user) {
        metadata.set('x-user-id', ctx.user.id)
        metadata.set('x-user-email', ctx.user.email)
        metadata.set('x-user-name', ctx.user.name)
        metadata.set('x-user-company-id', String(ctx.user.companyId))
        metadata.set('x-user-domain', ctx.user.domain)
        metadata.set('x-access-token', ctx.user.accessToken)
      }
      next(metadata, listener)
    })
    .build()

  return new InterceptingCall(nextCall(options), requester)
}
