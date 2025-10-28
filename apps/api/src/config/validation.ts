import * as Joi from 'joi';

export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'production', 'test').required(),

  // App
  PORT: Joi.number().default(3000),

  // DB (PostgreSQL)
  DB_HOST: Joi.string().hostname().required(),
  DB_PORT: Joi.number().port().required(),
  DB_USER: Joi.string().required(),
  DB_PASSWORD: Joi.string().allow('').required(),
  DB_NAME: Joi.string().required(),
  DB_SSL: Joi.boolean().default(false),
  DB_LOGGING: Joi.boolean().default(true),

  // 타임아웃/풀 사이즈
  DB_POOL_MIN: Joi.number().default(1),
  DB_POOL_MAX: Joi.number().default(10),
  DB_CONN_TIMEOUT_MS: Joi.number().default(10000),

  LOG_LEVEL: Joi.string()
    .valid('debug', 'info', 'warn', 'error')
    .default('info'),
  DATABASE_URL: Joi.string()
    .uri({ scheme: [/^postgres$/] })
    .required(),
  CORS_ORIGIN: Joi.string().default('*'),
}).unknown(true);
