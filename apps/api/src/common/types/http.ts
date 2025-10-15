import type { FastifyRequest, FastifyReply } from 'fastify';

export type RequestWithTraceId = FastifyRequest & { traceId?: string };
export type Reply = FastifyReply;
