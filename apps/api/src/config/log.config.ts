import { registerAs } from '@nestjs/config';

export const logConfig = registerAs('log', () => ({
  level: (process.env.LOG_LEVEL ?? 'info') as
    | 'debug'
    | 'info'
    | 'warn'
    | 'error',
}));
export type LogConfig = ReturnType<typeof logConfig>;
