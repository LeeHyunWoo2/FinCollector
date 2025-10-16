import * as Joi from 'joi';

export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'production', 'test').required(),
  PORT: Joi.number().port().default(3000),
  LOG_LEVEL: Joi.string()
    .valid('debug', 'info', 'warn', 'error')
    .default('info'),
  DATABASE_URL: Joi.string()
    .uri({ scheme: [/^postgres$/] })
    .required(),
  CORS_ORIGIN: Joi.string().default('*'),
}).unknown(true); // 필요 시 추가 키 허용
