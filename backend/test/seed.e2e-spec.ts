import { INestApplication } from '@nestjs/common';
import { App } from 'supertest/types';
import { DataSource } from 'typeorm';
import { Employee } from '../src/employees/entities/employee.entity';
import { SalaryHistory } from '../src/employees/entities/salary-history.entity';
import { generateEmployees } from '../src/seed/generate-employees';
import { seedDatabase } from '../src/seed/seed-database';
import { insertEmployee, resetDatabase } from './utils/factories';
import { createTestApp } from './utils/test-app';

const DATA = generateEmployees({
  seed: 1,
  count: 30,
  referenceDate: '2026-12-01',
});

describe('seedDatabase', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;

  beforeAll(async () => {
    app = await createTestApp();
    dataSource = app.get(DataSource);
  });

  beforeEach(async () => {
    await resetDatabase(app);
  });

  afterAll(async () => {
    await app.close();
  });

  it('inserts every generated employee and history entry, and reports the counts', async () => {
    const result = await seedDatabase(dataSource, DATA);

    expect(result).toEqual({
      employees: DATA.employees.length,
      salaryHistory: DATA.salaryHistory.length,
    });
    expect(await dataSource.getRepository(Employee).count()).toBe(30);
    expect(await dataSource.getRepository(SalaryHistory).count()).toBe(
      DATA.salaryHistory.length,
    );
  });

  it('inserts in batches smaller than the dataset', async () => {
    await seedDatabase(dataSource, DATA, { batchSize: 7 });

    expect(await dataSource.getRepository(Employee).count()).toBe(30);
    expect(await dataSource.getRepository(SalaryHistory).count()).toBe(
      DATA.salaryHistory.length,
    );
  });

  it('replaces existing data instead of appending to it', async () => {
    const existing = await insertEmployee(app);

    await seedDatabase(dataSource, DATA);
    await seedDatabase(dataSource, DATA);

    expect(await dataSource.getRepository(Employee).count()).toBe(30);
    expect(
      await dataSource.getRepository(Employee).findOneBy({ id: existing.id }),
    ).toBeNull();
  });

  it('stores employees exactly as generated', async () => {
    await seedDatabase(dataSource, DATA);
    const generated = DATA.employees[0];

    const stored = await dataSource
      .getRepository(Employee)
      .findOneByOrFail({ employeeCode: generated.employeeCode });

    expect(stored).toMatchObject(generated);
  });

  it('links each employee to its history, newest entry matching the current salary', async () => {
    await seedDatabase(dataSource, DATA);

    const mismatches: unknown[] = await dataSource.query(`
      SELECT e.id
      FROM employees e
      JOIN LATERAL (
        SELECT h.new_salary
        FROM salary_history h
        WHERE h.employee_id = e.id
        ORDER BY h.effective_date DESC
        LIMIT 1
      ) latest ON true
      WHERE latest.new_salary <> e.salary
    `);
    const withoutHistory: unknown[] = await dataSource.query(`
      SELECT e.id FROM employees e
      WHERE NOT EXISTS (SELECT 1 FROM salary_history h WHERE h.employee_id = e.id)
    `);

    expect(mismatches).toEqual([]);
    expect(withoutHistory).toEqual([]);
  });

  it('leaves existing data untouched when an insert fails', async () => {
    const existing = await insertEmployee(app);
    const broken = {
      employees: [
        DATA.employees[0],
        { ...DATA.employees[1], email: DATA.employees[0].email },
      ],
      salaryHistory: [],
    };

    await expect(seedDatabase(dataSource, broken)).rejects.toThrow();

    expect(await dataSource.getRepository(Employee).count()).toBe(1);
    expect(
      await dataSource.getRepository(Employee).findOneBy({ id: existing.id }),
    ).not.toBeNull();
  });
});
