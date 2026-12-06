import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { MIGRATIONS } from '../database/migrations';

/** In tests, `.env.test` wins so integration tests never touch the hosted database. */
export function envFilePaths(nodeEnv: string | undefined): string[] {
  return nodeEnv === 'test' ? ['.env.test', '.env'] : ['.env'];
}

export function sslOption(
  value: string | undefined,
): false | { rejectUnauthorized: true } {
  return value === 'true' ? { rejectUnauthorized: true } : false;
}

export function buildTypeOrmOptions(
  config: ConfigService,
): TypeOrmModuleOptions {
  const isTest = config.get<string>('NODE_ENV') === 'test';

  return {
    type: 'postgres',
    host: config.getOrThrow<string>('DATABASE_HOST'),
    port: Number(config.getOrThrow<string>('DATABASE_PORT')),
    username: config.getOrThrow<string>('DATABASE_USER'),
    password: config.getOrThrow<string>('DATABASE_PASSWORD'),
    database: config.getOrThrow<string>(
      isTest ? 'DATABASE_TEST_NAME' : 'DATABASE_NAME',
    ),
    ssl: sslOption(config.get<string>('DATABASE_SSL')),
    uuidExtension: 'pgcrypto',
    autoLoadEntities: true,
    synchronize: false,
    migrations: MIGRATIONS,
    migrationsRun: isTest,
  };
}
