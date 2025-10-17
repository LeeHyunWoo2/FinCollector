import { registerAs } from '@nestjs/config';

export const appConfig = registerAs('app', () => ({
  nodeEnv: (process.env.NODE_ENV ?? 'development') as
    | 'development'
    | 'production'
    | 'test',
  port: Number(process.env.PORT ?? 3000),
}));
export type AppConfig = ReturnType<typeof appConfig>;
