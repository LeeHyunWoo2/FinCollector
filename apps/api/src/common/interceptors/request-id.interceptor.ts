import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { LoggerService } from '../logger/logger.service';

import type { FastifyReply, FastifyRequest } from 'fastify';

/**
 * RequestIdInterceptor
 *
 * - 클라이언트가 x-request-id 헤더를 보냈으면 그대로 사용, 없으면 UUID 생성.
 * - request 객체에 requestId로 저장.
 * - response 헤더에 x-request-id로 저장.
 */
@Injectable()
export class RequestIdInterceptor implements NestInterceptor {
  constructor(private readonly logger: LoggerService) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler<unknown>,
  ): Observable<unknown> {
    const http = context.switchToHttp();
    const req = http.getRequest<FastifyRequest & { requestId?: string }>();
    const reply = http.getResponse<FastifyReply>();

    const incoming = req.headers['x-request-id'];
    const requestId = Array.isArray(incoming)
      ? incoming[0]
      : incoming || randomUUID();

    req.requestId = requestId;
    reply.header('x-request-id', requestId);

    const started = Date.now();

    // 파이프라인 실행 후 로깅
    return next.handle().pipe(
      tap(() => {
        const duration = Date.now() - started;
        this.logger.log(
          JSON.stringify({
            requestId,
            method: req.method,
            url: req.url,
            status: reply.statusCode,
            duration_ms: duration,
          }),
          'Request',
        );
      }),
      catchError((err) => {
        const duration = Date.now() - started;
        this.logger.error(
          JSON.stringify({
            requestId,
            method: req.method,
            url: req.url,
            status: reply.statusCode,
            duration_ms: duration,
            error: err?.message,
          }),
          err?.stack,
          'RequestError',
        );
        return throwError(() => err);
      }),
    );
  }
}
