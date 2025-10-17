import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import helmet from '@fastify/helmet';
import cors from '@fastify/cors';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { LoggerService } from './common/logger/logger.service';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ logger: false }),
  );

  const logger = app.get(LoggerService);
  app.useLogger(logger);

  await app.register(helmet, { contentSecurityPolicy: false });

  const config = app.get(ConfigService);
  const corsCfg = config.get('cors', { infer: true });
  const appCfg = config.get('app', { infer: true });

  await app.register(cors, {
    origin: corsCfg.origins,
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(new HttpExceptionFilter());

  await app.listen({ port: appCfg.port, host: '0.0.0.0' });
}

void bootstrap();
