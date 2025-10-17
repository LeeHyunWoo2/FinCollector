import { defineConfig } from '@mikro-orm/postgresql';
import * as path from 'node:path';
import * as process from 'node:process';
import 'dotenv/config';

const root = path.resolve(__dirname);
const srcDir = path.resolve(root, 'src');
const distDir = path.resolve(root, 'dist');

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('MikroORM DATABASE_URL 키 누락 ( .env.* 확인 필요 )');
}

export default defineConfig({
  clientUrl: databaseUrl,
  entities: [path.join(distDir, '/db/entities')],
  entitiesTs: [path.join(srcDir, '/db/entities')],
  migrations: {
    path: path.join(srcDir, '/db/migrations'),
    pathTs: path.join(srcDir, '/db/migrations'),
    glob: '!(*.d).{js,ts}',
    tableName: 'mikroorm_migrations',
    emit: 'ts',
  },
  schemaGenerator: {
    disableForeignKeys: false,
  },
  debug: process.env.NODE_ENV !== 'production',
  forceUtcTimezone: true,
});
