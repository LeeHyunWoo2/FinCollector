import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  InternalServerErrorException,
  Logger,
  HttpStatus,
} from '@nestjs/common';
import type { FastifyReply, FastifyRequest } from 'fastify';

import { OrchestrationError } from '../errors/orchestration.error';
import { ErrorCode } from '@api/domain/schemas/error-code.enum';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<FastifyReply>();
    const req = ctx.getRequest<FastifyRequest & { requestId?: string }>();

    // 도메인 예외
    if (exception instanceof OrchestrationError) {
      const status = this.mapErrorCodeToStatus(exception.code);

      const body = {
        statusCode: status,
        code: exception.code,
        message: exception.detailMessage,
        requestId: exception.requestId,
        path: req.url,
        timestamp: new Date().toISOString(),
      };

      this.logger.error(
        `[${exception.requestId}] ${exception.code}: ${exception.detailMessage}`,
      );

      res.status(status);
      return res.send(body);
    }

    // Nest HttpException
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const responseBody = exception.getResponse();

      const message =
        typeof responseBody === 'string'
          ? responseBody
          : // eslint-disable-next-line @typescript-eslint/no-explicit-any
            ((responseBody as any).message ?? responseBody);

      const body = {
        statusCode: status,
        message,
        requestId: req.requestId ?? 'unknown-request-id',
        path: req.url,
        timestamp: new Date().toISOString(),
      };

      this.logger.error(`[HttpException] ${status} ${message}`);

      res.status(status);
      return res.send(body);
    }

    // 그 밖의 예외
    const fallback = new InternalServerErrorException();
    const status = fallback.getStatus();

    const body = {
      statusCode: status,
      code: ErrorCode.UNKNOWN,
      message: 'Internal server error',
      requestId: req.requestId ?? 'unknown-request-id',
      path: req.url,
      timestamp: new Date().toISOString(),
    };

    this.logger.error(
      `[UNKNOWN] 500 Internal server error`,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (exception as any)?.stack,
    );

    res.status(status);
    return res.send(body);
  }

  private mapErrorCodeToStatus(code: ErrorCode): number {
    switch (code) {
      case ErrorCode.TIMEOUT:
        return HttpStatus.GATEWAY_TIMEOUT; // 504
      case ErrorCode.CIRCUIT_OPEN:
        return HttpStatus.SERVICE_UNAVAILABLE; // 503
      case ErrorCode.TRANSIENT_UPSTREAM_ERROR:
        return HttpStatus.BAD_GATEWAY; // 502
      case ErrorCode.NORMALIZATION_FAILED:
        return HttpStatus.UNPROCESSABLE_ENTITY; // 422
      case ErrorCode.TRANSACTION_FAILED:
        return HttpStatus.INTERNAL_SERVER_ERROR; // 500
      default:
        return HttpStatus.INTERNAL_SERVER_ERROR;
    }
  }
}
