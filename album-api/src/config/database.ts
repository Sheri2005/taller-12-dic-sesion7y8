import { fileURLToPath } from 'node:url';
import type { DataSourceOptions } from 'typeorm';

export function opcionesBD(env = process.env): DataSourceOptions {
  const produccion = env.NODE_ENV === 'production';
  return {
    type: 'postgres',
    ...(env.DATABASE_URL
      ? { url: env.DATABASE_URL, ssl: { rejectUnauthorized: false } }
      : {
          host: env.DB_HOST ?? 'localhost',
          port: Number(env.DB_PORT ?? 5432),
          username: env.DB_USER ?? 'postgres',
          password: env.DB_PASSWORD ?? 'postgres',
          database: env.DB_NAME ?? 'album',
        }),
    entities: [fileURLToPath(new URL('../**/*.entity.js', import.meta.url))],
    migrations: [fileURLToPath(new URL('../migrations/*.js', import.meta.url))],
    synchronize: !produccion,
    migrationsRun: produccion,
  };
}