import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
} from '@nestjs/common';
import type { RequestWithTraceId, Reply } from '../types/http';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const http = host.switchToHttp();
    const req = http.getRequest<RequestWithTraceId>();
    const reply = http.getResponse<Reply>();

    const traceId = req.traceId;
    let status = 500;
    let message: string | string[] = 'Internal Server Error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const r = exception.getResponse();
      // TODO: 이 any 는 에러 스키마가 정해지면 전용 타입으로 변경할것
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      message = typeof r === 'string' ? r : ((r as any)?.message ?? message);
    }

    const body = {
      ok: false as const,
      error: {
        code: status,
        message,
        traceId,
      },
    };

    reply.status(status).send(body);

    console.error(
      JSON.stringify({
        level: 'error',
        msg: 'request_error',
        traceId,
        status,
        path: req.url,
        method: req.method,
      }),
    );
  }
}
