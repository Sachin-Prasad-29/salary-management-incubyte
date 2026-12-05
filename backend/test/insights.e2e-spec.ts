import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { ExchangeRates } from '../src/config/reference-data';
import { EXCHANGE_RATES_TOKEN } from '../src/insights/exchange-rates.token';
import { insertEmployee, resetDatabase } from './utils/factories';
import { createTestApp } from './utils/test-app';

/** Round numbers so every expected value below can be checked by hand. */
const TEST_RATES: ExchangeRates = {
  asOf: '2026-01-01',
  toUsd: {
    USD: 1,
    INR: 0.01,
    GBP: 2,
    EUR: 1,
    CAD: 1,
    AUD: 1,
    SGD: 1,
    JPY: 0.01,
  },
};

/**
 * Dataset (local salary → USD):
 *   IN  Engineering  Software Engineer   1,000,000 INR →  10,000
 *   IN  Engineering  Software Engineer   2,000,000 INR →  20,000
 *   IN  Sales        Account Executive   3,000,000 INR →  30,000
 *   US  Engineering  Software Engineer     100,000 USD → 100,000
 *   US  Sales        Account Executive     200,000 USD → 200,000
 *   GB  Engineering  Software Engineer      50,000 GBP → 100,000
 */
async function seedDataset(app: INestApplication) {
  const rows = [
    ['IN', 'Engineering', 'Software Engineer', 1_000_000],
    ['IN', 'Engineering', 'Software Engineer', 2_000_000],
    ['IN', 'Sales', 'Account Executive', 3_000_000],
    ['US', 'Engineering', 'Software Engineer', 100_000],
    ['US', 'Sales', 'Account Executive', 200_000],
    ['GB', 'Engineering', 'Software Engineer', 50_000],
  ] as const;

  for (const [country, department, jobTitle, salary] of rows) {
    await insertEmployee(app, { country, department, jobTitle, salary });
  }
}

describe('Insights API', () => {
  let app: INestApplication<App>;
  let http: ReturnType<typeof request>;

  beforeAll(async () => {
    app = await createTestApp((builder) =>
      builder.overrideProvider(EXCHANGE_RATES_TOKEN).useValue(TEST_RATES),
    );
    http = request(app.getHttpServer());
  });

  beforeEach(async () => {
    await resetDatabase(app);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /api/insights/summary', () => {
    it('reports org-wide headcount and USD payroll statistics', async () => {
      await seedDataset(app);

      const response = await http.get('/api/insights/summary').expect(200);

      expect(response.body).toEqual({
        headcount: 6,
        countryCount: 3,
        // 10k + 20k + 30k + 100k + 200k + 100k
        totalPayrollUsd: 460_000,
        // 460,000 / 6
        averageSalaryUsd: 76_666.67,
        // sorted: 10k 20k 30k | 100k 100k 200k → (30k + 100k) / 2
        medianSalaryUsd: 65_000,
        exchangeRatesAsOf: '2026-01-01',
      });
    });

    it('returns zeros for an empty organisation', async () => {
      const response = await http.get('/api/insights/summary').expect(200);

      expect(response.body).toEqual({
        headcount: 0,
        countryCount: 0,
        totalPayrollUsd: 0,
        averageSalaryUsd: 0,
        medianSalaryUsd: 0,
        exchangeRatesAsOf: '2026-01-01',
      });
    });
  });

  describe('GET /api/insights/by-country', () => {
    it('reports local-currency statistics and a USD average per country, ordered by country code', async () => {
      await seedDataset(app);

      const response = await http.get('/api/insights/by-country').expect(200);

      expect(response.body).toEqual([
        {
          country: 'GB',
          countryName: 'United Kingdom',
          currency: 'GBP',
          headcount: 1,
          minSalary: 50_000,
          maxSalary: 50_000,
          averageSalary: 50_000,
          medianSalary: 50_000,
          averageSalaryUsd: 100_000,
        },
        {
          country: 'IN',
          countryName: 'India',
          currency: 'INR',
          headcount: 3,
          minSalary: 1_000_000,
          maxSalary: 3_000_000,
          averageSalary: 2_000_000,
          medianSalary: 2_000_000,
          averageSalaryUsd: 20_000,
        },
        {
          country: 'US',
          countryName: 'United States',
          currency: 'USD',
          headcount: 2,
          minSalary: 100_000,
          maxSalary: 200_000,
          averageSalary: 150_000,
          // even count: average of the two middle values
          medianSalary: 150_000,
          averageSalaryUsd: 150_000,
        },
      ]);
    });

    it('returns an empty list for an empty organisation', async () => {
      const response = await http.get('/api/insights/by-country').expect(200);

      expect(response.body).toEqual([]);
    });
  });

  describe('GET /api/insights/by-job-title', () => {
    it('reports statistics per job title within the country, ordered by title', async () => {
      await seedDataset(app);

      const response = await http
        .get('/api/insights/by-job-title?country=IN')
        .expect(200);

      expect(response.body).toEqual({
        country: 'IN',
        currency: 'INR',
        items: [
          {
            jobTitle: 'Account Executive',
            headcount: 1,
            minSalary: 3_000_000,
            maxSalary: 3_000_000,
            averageSalary: 3_000_000,
            medianSalary: 3_000_000,
          },
          {
            jobTitle: 'Software Engineer',
            headcount: 2,
            minSalary: 1_000_000,
            maxSalary: 2_000_000,
            averageSalary: 1_500_000,
            medianSalary: 1_500_000,
          },
        ],
      });
    });

    it('returns no items for a supported country without employees', async () => {
      await seedDataset(app);

      const response = await http
        .get('/api/insights/by-job-title?country=JP')
        .expect(200);

      expect(response.body).toEqual({
        country: 'JP',
        currency: 'JPY',
        items: [],
      });
    });

    it.each([
      ['a missing country', ''],
      ['an unsupported country', '?country=XX'],
    ])('rejects %s with 400', async (_case, query) => {
      await http.get(`/api/insights/by-job-title${query}`).expect(400);
    });
  });

  describe('GET /api/insights/by-department', () => {
    it('reports headcount and USD payroll per department, ordered by name', async () => {
      await seedDataset(app);

      const response = await http
        .get('/api/insights/by-department')
        .expect(200);

      expect(response.body).toEqual([
        {
          department: 'Engineering',
          headcount: 4,
          // 10k + 20k + 100k + 100k
          totalPayrollUsd: 230_000,
          averageSalaryUsd: 57_500,
        },
        {
          department: 'Sales',
          headcount: 2,
          // 30k + 200k
          totalPayrollUsd: 230_000,
          averageSalaryUsd: 115_000,
        },
      ]);
    });

    it('returns an empty list for an empty organisation', async () => {
      const response = await http
        .get('/api/insights/by-department')
        .expect(200);

      expect(response.body).toEqual([]);
    });
  });
});
