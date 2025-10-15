import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Observable, tap } from 'rxjs';
import type { RequestWithTraceId, Reply } from '../types/http';

@Injectable()
export class RequestIdInterceptor implements NestInterceptor {
  intercept(
    context: ExecutionContext,
    next: CallHandler<unknown>,
  ): Observable<unknown> {
    const http = context.switchToHttp();
    const req = http.getRequest<RequestWithTraceId>();
    const reply = http.getResponse<Reply>();

    const incoming = req.headers['x-request-id'];
    const incomingId = Array.isArray(incoming) ? incoming[0] : incoming;
    const traceId = incomingId ?? randomUUID();

    req.traceId = traceId;
    reply.header('x-request-id', traceId);

    const started = Date.now();
    return next.handle().pipe(
      tap(() => {
        const duration = Date.now() - started;
        // 추후 pino로 교체 예정
        console.info(
          JSON.stringify({
            level: 'info',
            msg: 'request_ok',
            traceId,
            method: req.method,
            url: req.url,
            duration_ms: duration,
          }),
        );
      }),
    );
  }
}
