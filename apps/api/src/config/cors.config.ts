import { registerAs } from '@nestjs/config';

function parseOrigins(raw: string | undefined): string[] | true {
  if (!raw || raw === '*') return true;
  const items = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return items.length ? items : true;
}

export const corsConfig = registerAs('cors', () => ({
  origins: parseOrigins(process.env.CORS_ORIGIN),
}));
export type CorsConfig = ReturnType<typeof corsConfig>;
