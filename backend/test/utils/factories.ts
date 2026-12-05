import { INestApplication } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { currencyForCountry } from '../../src/config/reference-data';
import { Employee } from '../../src/employees/entities/employee.entity';

let sequence = 0;

export function buildEmployee(
  overrides: Partial<Employee> = {},
): Partial<Employee> {
  sequence += 1;
  const country = overrides.country ?? 'IN';

  return {
    employeeCode: `EMP-T${String(sequence).padStart(4, '0')}`,
    fullName: `Test Employee ${sequence}`,
    email: `test.employee.${sequence}@acme.test`,
    jobTitle: 'Software Engineer',
    department: 'Engineering',
    country,
    currency: currencyForCountry(country),
    employmentType: 'FULL_TIME',
    hireDate: '2022-01-10',
    salary: 1_000_000,
    ...overrides,
  };
}

export async function insertEmployee(
  app: INestApplication,
  overrides: Partial<Employee> = {},
): Promise<Employee> {
  const repository = app.get(DataSource).getRepository(Employee);
  return repository.save(repository.create(buildEmployee(overrides)));
}

export async function resetDatabase(app: INestApplication): Promise<void> {
  await app.get(DataSource).query('TRUNCATE salary_history, employees');
}
