import { config } from 'dotenv';
import { DataSource } from 'typeorm';
import { envFilePaths, sslOption } from '../config/database.config';
import { Employee } from '../employees/entities/employee.entity';
import { SalaryHistory } from '../employees/entities/salary-history.entity';
import { MIGRATIONS } from './migrations';

config({ path: envFilePaths(process.env.NODE_ENV), quiet: true });

const isTest = process.env.NODE_ENV === 'test';

/** Used by the TypeORM CLI (migrations) and the seed script, outside Nest. */
export default new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST,
  port: Number(process.env.DATABASE_PORT),
  username: process.env.DATABASE_USER,
  password: process.env.DATABASE_PASSWORD,
  database: isTest ? process.env.DATABASE_TEST_NAME : process.env.DATABASE_NAME,
  ssl: sslOption(process.env.DATABASE_SSL),
  uuidExtension: 'pgcrypto',
  entities: [Employee, SalaryHistory],
  migrations: MIGRATIONS,
});
