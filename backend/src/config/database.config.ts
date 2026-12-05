import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { MIGRATIONS } from '../database/migrations';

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
    uuidExtension: 'pgcrypto',
    autoLoadEntities: true,
    synchronize: false,
    migrations: MIGRATIONS,
    migrationsRun: isTest,
  };
}
