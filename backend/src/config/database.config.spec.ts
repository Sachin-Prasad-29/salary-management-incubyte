import { ConfigService } from '@nestjs/config';
import { buildTypeOrmOptions, envFilePaths } from './database.config';

const BASE_ENV = {
  DATABASE_HOST: 'db.example.com',
  DATABASE_PORT: '5432',
  DATABASE_USER: 'app',
  DATABASE_PASSWORD: 'secret',
  DATABASE_NAME: 'app_db',
  DATABASE_TEST_NAME: 'app_db_test',
};

function configWith(values: Record<string, string>): ConfigService {
  const config = new ConfigService({ ...BASE_ENV, ...values });
  config.skipProcessEnv = true;
  return config;
}

describe('buildTypeOrmOptions', () => {
  it('connects without SSL when DATABASE_SSL is not set (local Docker)', () => {
    const options = buildTypeOrmOptions(configWith({}));

    expect(options).toMatchObject({ ssl: false });
  });

  it('requires a verified SSL connection when DATABASE_SSL is true (hosted Postgres)', () => {
    const options = buildTypeOrmOptions(configWith({ DATABASE_SSL: 'true' }));

    expect(options).toMatchObject({ ssl: { rejectUnauthorized: true } });
  });

  it('uses the test database when NODE_ENV is test', () => {
    const options = buildTypeOrmOptions(configWith({ NODE_ENV: 'test' }));

    expect(options).toMatchObject({ database: 'app_db_test' });
  });

  it('uses the main database otherwise', () => {
    const options = buildTypeOrmOptions(configWith({ NODE_ENV: 'production' }));

    expect(options).toMatchObject({ database: 'app_db' });
  });
});

describe('envFilePaths', () => {
  it('lets .env.test override .env when running tests', () => {
    expect(envFilePaths('test')).toEqual(['.env.test', '.env']);
  });

  it('reads only .env outside tests', () => {
    expect(envFilePaths('development')).toEqual(['.env']);
    expect(envFilePaths(undefined)).toEqual(['.env']);
  });
});
