import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { PostgreSqlDriver } from '@mikro-orm/postgresql';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { RequestIdInterceptor } from './common/interceptors/request-id.interceptor';
import { LoggerModule } from './common/logger/logger.module';
import { DatabaseModule } from './db/database.module';
import {
  appConfig,
  dbConfig,
  logConfig,
  corsConfig,
  envValidationSchema,
} from './config';
import { OrchestratorModule } from '@api/orchestrator/orchestrator.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.dev', '.env.common'],
      validationSchema: envValidationSchema,
      load: [appConfig, dbConfig, logConfig, corsConfig],
    }),

    MikroOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const db = config.get('db', { infer: true });
        const app = config.get('app', { infer: true });

        return {
          driver: PostgreSqlDriver,
          clientUrl: db.url,
          forceUtcTimezone: true,
          debug: app.nodeEnv !== 'production',
          migrations: {
            path: 'dist/apps/api/src/db/migrations',
            pathTs: 'apps/api/src/db/migrations',
            tableName: 'mikroorm_migrations',
          },
        };
      },
    }),

    LoggerModule,
    DatabaseModule,
    OrchestratorModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_INTERCEPTOR,
      useClass: RequestIdInterceptor,
    },
  ],
})
export class AppModule {}
