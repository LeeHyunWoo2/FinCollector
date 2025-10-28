import { registerAs } from '@nestjs/config';

export const dbConfig = registerAs('db', () => ({
  url: process.env.DATABASE_URL!,
  host: process.env.DB_HOST!,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER!,
  password: process.env.DB_PASSWORD ?? '',
  name: process.env.DB_NAME!,
  ssl: String(process.env.DB_SSL).toLowerCase() === 'true',
  logging: String(process.env.DB_LOGGING).toLowerCase() === 'true',
  pool: {
    min: Number(process.env.DB_POOL_MIN ?? 1),
    max: Number(process.env.DB_POOL_MAX ?? 10),
  },
  connTimeoutMs: Number(process.env.DB_CONN_TIMEOUT_MS ?? 10000),
}));

export type DbConfig = ReturnType<typeof dbConfig>;
