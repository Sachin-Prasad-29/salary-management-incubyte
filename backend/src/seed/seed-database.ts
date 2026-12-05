import { DataSource, EntityManager, type EntityTarget } from 'typeorm';
import { Employee } from '../employees/entities/employee.entity';
import { SalaryHistory } from '../employees/entities/salary-history.entity';
import type { GeneratedData } from './generate-employees';

export interface SeedOptions {
  /** Rows per INSERT; keeps each statement well under Postgres' 65,535 parameter limit. */
  batchSize?: number;
}

export interface SeedResult {
  employees: number;
  salaryHistory: number;
}

/** Replaces all employee data in one transaction: a failed seed leaves the database as it was. */
export async function seedDatabase(
  dataSource: DataSource,
  data: GeneratedData,
  { batchSize = 1_000 }: SeedOptions = {},
): Promise<SeedResult> {
  await dataSource.transaction(async (manager) => {
    await manager.query('TRUNCATE salary_history, employees');
    await insertInBatches(manager, Employee, data.employees, batchSize);
    await insertInBatches(
      manager,
      SalaryHistory,
      data.salaryHistory,
      batchSize,
    );
  });

  return {
    employees: data.employees.length,
    salaryHistory: data.salaryHistory.length,
  };
}

async function insertInBatches<T extends object>(
  manager: EntityManager,
  entity: EntityTarget<T>,
  rows: readonly object[],
  batchSize: number,
): Promise<void> {
  for (let start = 0; start < rows.length; start += batchSize) {
    await manager
      .createQueryBuilder()
      .insert()
      .into(entity)
      .values(rows.slice(start, start + batchSize))
      .updateEntity(false)
      .execute();
  }
}
