import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { RequestIdInterceptor } from './common/interceptors/request-id.interceptor';
import { configuration, envValidationSchema } from './config';

const envFileByNodeEnv = () => {
  const env = process.env.NODE_ENV ?? 'development';
  if (env === 'production') return ['.env.prod', '.env.common'];
  if (env === 'test') return ['.env.test', '.env.common'];
  return ['.env.dev', '.env.common'];
};

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: envFileByNodeEnv(),
      load: [configuration],
      validationSchema: envValidationSchema,
      cache: true,
    }),
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_INTERCEPTOR, useClass: RequestIdInterceptor },
  ],
})
export class AppModule {}
