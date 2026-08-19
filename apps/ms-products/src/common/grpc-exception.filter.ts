import { Catch, Logger } from '@nestjs/common'
import type { RpcExceptionFilter } from '@nestjs/common'
import { throwError } from 'rxjs'
import type { Observable } from 'rxjs'

@Catch()
export class GrpcExceptionFilter implements RpcExceptionFilter {
  private readonly logger = new Logger('RpcExceptionsHandler')

  catch(exception: unknown): Observable<any> {
    if (this.isGrpcPayload(exception)) {
      return throwError(() => exception)
    }
    if (this.isRpcExceptionLike(exception)) {
      const error = (exception as { getError(): unknown }).getError()
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in (error as Record<string, unknown>)
      ) {
        return throwError(() => error)
      }
      if (typeof error === 'string') {
        return throwError(() => ({ message: error }))
      }
    }

    if (
      !(
        exception instanceof Error &&
        (exception.constructor?.name === 'IntrinsicException' ||
          exception.name === 'IntrinsicException')
      )
    ) {
      this.logger.error(exception)
    }

    return throwError(() => ({
      code: 2,
      message: exception instanceof Error ? exception.message : 'Internal server error',
    }))
  }

  private isGrpcPayload(exception: unknown): boolean {
    return (
      typeof exception === 'object' &&
      exception !== null &&
      typeof (exception as { code?: unknown }).code === 'number' &&
      typeof (exception as { message?: unknown }).message === 'string' &&
      (exception as { code: number }).code >= 1 &&
      (exception as { code: number }).code <= 16
    )
  }

  private isRpcExceptionLike(exception: unknown): boolean {
    if (exception === null || exception === undefined) {
      return false
    }
    if (typeof exception !== 'object') {
      return false
    }
    if (
      'getError' in exception &&
      typeof (exception as { getError(): unknown }).getError === 'function'
    ) {
      const error = (exception as { getError(): unknown }).getError()
      return error !== null && error !== undefined
    }
    return false
  }
}
