import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Logger } from '@nestjs/common'
import { Observable, tap } from 'rxjs'

@Injectable()
export class GrpcLogInterceptor implements NestInterceptor {
  private readonly logger = new Logger('gRPC')

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const handler = context.getHandler().name
    const controller = context.getClass().name
    const start = performance.now()

    return next.handle().pipe(
      tap(() => this.logger.log(`${controller}.${handler} (${(performance.now() - start).toFixed(2)}ms)`)),
    )
  }
}
