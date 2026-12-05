import dataSource from '../database/data-source';
import { generateEmployees } from './generate-employees';
import { seedDatabase } from './seed-database';

const SEED = 2026;
const EMPLOYEE_COUNT = 10_000;
const REFERENCE_DATE = '2026-12-01';

async function main(): Promise<void> {
  const startedAt = performance.now();
  await dataSource.initialize();
  try {
    const data = generateEmployees({
      seed: SEED,
      count: EMPLOYEE_COUNT,
      referenceDate: REFERENCE_DATE,
    });
    const result = await seedDatabase(dataSource, data);
    const seconds = ((performance.now() - startedAt) / 1000).toFixed(1);
    console.log(
      `Seeded ${result.employees} employees and ${result.salaryHistory} salary history entries into "${String(dataSource.options.database)}" in ${seconds}s`,
    );
  } finally {
    await dataSource.destroy();
  }
}

main().catch((error: unknown) => {
  console.error('Seed failed:', error);
  process.exitCode = 1;
});
