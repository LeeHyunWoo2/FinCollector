import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { NormalizedRecord } from './entities/normalized-record.entity';
import { PostgreSqlDriver } from '@mikro-orm/postgresql';

@Module({
  imports: [
    MikroOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) => {
        const db = cfg.get('db', { infer: true });
        const app = cfg.get('app', { infer: true });
        return {
          driver: PostgreSqlDriver,
          clientUrl: db.url,
          entities: [NormalizedRecord],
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
    MikroOrmModule.forFeature([NormalizedRecord]),
  ],
  exports: [MikroOrmModule],
})
export class DatabaseModule {}
