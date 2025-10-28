import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { PostgreSqlDriver } from '@mikro-orm/postgresql';
import { NormalizedRecord } from './entities/normalized-record.entity';
import { dbConfig, type DbConfig } from '@api/config';

@Module({
  imports: [
    ConfigModule.forFeature(dbConfig),

    MikroOrmModule.forRootAsync({
      imports: [ConfigModule.forFeature(dbConfig)],
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) => {
        const db = cfg.get<ReturnType<typeof dbConfig>>('db') as DbConfig;

        return {
          driver: PostgreSqlDriver,
          clientUrl: db.url,
          entities: [NormalizedRecord],
          dbName: db.name,
          host: db.host,
          port: db.port,
          user: db.user,
          password: db.password,
          debug: db.logging,
          driverOptions: {
            connection: db.ssl
              ? { ssl: { rejectUnauthorized: false } }
              : undefined,
          },
          migrations: {
            path: 'apps/api/migrations',
            pathTs: 'apps/api/migrations',
            emit: 'ts',
            snapshot: true,
            allOrNothing: true,
          },
          pool: { min: db.pool.min, max: db.pool.max },
          connectTimeout: db.connTimeoutMs,
        };
      },
    }),

    MikroOrmModule.forFeature([NormalizedRecord]),
  ],
  exports: [MikroOrmModule],
})
export class DatabaseModule {}
