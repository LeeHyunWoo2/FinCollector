import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';

/**
 * @RequestId() 데코레이터
 *
 * RequestIdInterceptor 가 심어둔 req.requestId 값을
 * 컨트롤러 파라미터로 주입한다.
 */
export const RequestId = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string => {
    const req = ctx
      .switchToHttp()
      .getRequest<FastifyRequest & { requestId?: string }>();
    return req.requestId ?? 'unknown-request-id';
  },
);
