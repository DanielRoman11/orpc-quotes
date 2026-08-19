import { Catch, ArgumentsHost, HttpStatus, Logger } from '@nestjs/common'
import { BaseExceptionFilter } from '@nestjs/core'

const grpcStatusCodes = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16])

const grpcToHttp: Record<number, number> = {
  1: 499,
  3: HttpStatus.BAD_REQUEST,
  4: HttpStatus.GATEWAY_TIMEOUT,
  5: HttpStatus.NOT_FOUND,
  6: HttpStatus.CONFLICT,
  7: HttpStatus.FORBIDDEN,
  8: HttpStatus.TOO_MANY_REQUESTS,
  9: HttpStatus.BAD_REQUEST,
  10: HttpStatus.CONFLICT,
  11: HttpStatus.BAD_REQUEST,
  12: HttpStatus.NOT_IMPLEMENTED,
  13: HttpStatus.INTERNAL_SERVER_ERROR,
  14: HttpStatus.SERVICE_UNAVAILABLE,
  15: HttpStatus.INTERNAL_SERVER_ERROR,
  16: HttpStatus.UNAUTHORIZED,
}

@Catch()
export class GrpcExceptionFilter extends BaseExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const code = this.resolveGrpcCode(exception)

    if (code === undefined) {
      super.catch(exception, host)
      return
    }

    const ctx = host.switchToHttp()
    const response = ctx.getResponse()
    const statusCode = grpcToHttp[code] ?? HttpStatus.INTERNAL_SERVER_ERROR
    const details = this.resolveDetails(exception)

    if (statusCode >= 500) {
      this.logger.error(exception)
    }

    response.status(statusCode).send({
      statusCode,
      message: details,
    })
  }

  private readonly logger = new Logger(GrpcExceptionFilter.name)

  private resolveGrpcCode(exception: unknown): number | undefined {
    if (exception && typeof exception === 'object' && 'code' in exception) {
      const code = (exception as { code: unknown }).code
      if (typeof code === 'number' && grpcStatusCodes.has(code)) {
        return code
      }
    }
    return undefined
  }

  private resolveDetails(exception: unknown): string {
    if (exception && typeof exception === 'object') {
      if ('details' in exception && typeof (exception as { details: unknown }).details === 'string') {
        return (exception as { details: string }).details
      }
      if ('message' in exception && typeof (exception as { message: unknown }).message === 'string') {
        return (exception as { message: string }).message
      }
    }
    return 'Internal server error'
  }
}
