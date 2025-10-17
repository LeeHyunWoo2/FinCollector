import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Observable, tap, catchError, throwError } from 'rxjs';
import type { RequestWithTraceId, Reply } from '../types/http';
import { LoggerService } from '../logger/logger.service';

@Injectable()
export class RequestIdInterceptor implements NestInterceptor {
  constructor(private readonly logger: LoggerService) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler<unknown>,
  ): Observable<unknown> {
    const http = context.switchToHttp();
    const req = http.getRequest<RequestWithTraceId>();
    const reply = http.getResponse<Reply>();

    const incoming = req.headers['x-request-id'];
    const traceId = Array.isArray(incoming)
      ? incoming[0]
      : incoming || randomUUID();
    req.traceId = traceId;
    reply.header('x-request-id', traceId);

    const started = Date.now();

    return next.handle().pipe(
      tap(() => {
        const duration = Date.now() - started;
        this.logger.log(
          JSON.stringify({
            traceId,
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
            traceId,
            method: req.method,
            url: req.url,
            status: reply.statusCode,
            duration_ms: duration,
            error: err?.message,
          }),
          err.stack,
          'RequestError',
        );
        return throwError(() => err);
      }),
    );
  }
}
