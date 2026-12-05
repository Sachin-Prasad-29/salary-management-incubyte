import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { COUNTRIES } from '../src/config/reference-data';
import { insertEmployee, resetDatabase } from './utils/factories';
import { createTestApp } from './utils/test-app';

describe('GET /api/meta/filters', () => {
  let app: INestApplication<App>;
  let http: ReturnType<typeof request>;

  beforeAll(async () => {
    app = await createTestApp();
    http = request(app.getHttpServer());
  });

  beforeEach(async () => {
    await resetDatabase(app);
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns every supported country and employment type, with empty lists when there are no employees', async () => {
    const response = await http.get('/api/meta/filters').expect(200);

    expect(response.body).toEqual({
      countries: COUNTRIES.map(({ code, name, currency }) => ({
        code,
        name,
        currency,
      })),
      departments: [],
      jobTitles: [],
      employmentTypes: ['FULL_TIME', 'PART_TIME', 'CONTRACT'],
    });
  });

  it('returns distinct departments and job titles in use, sorted alphabetically', async () => {
    const rows = [
      ['Sales', 'Account Executive'],
      ['Engineering', 'Software Engineer'],
      ['Engineering', 'Software Engineer'],
      ['Engineering', 'Engineering Manager'],
      ['Finance', 'Financial Analyst'],
    ] as const;
    for (const [department, jobTitle] of rows) {
      await insertEmployee(app, { department, jobTitle });
    }

    const response = await http.get('/api/meta/filters').expect(200);

    expect(response.body.departments).toEqual([
      'Engineering',
      'Finance',
      'Sales',
    ]);
    expect(response.body.jobTitles).toEqual([
      'Account Executive',
      'Engineering Manager',
      'Financial Analyst',
      'Software Engineer',
    ]);
  });

  it('lists countries even when no employees work there', async () => {
    await insertEmployee(app, { country: 'IN' });

    const response = await http.get('/api/meta/filters').expect(200);

    expect(response.body.countries).toHaveLength(COUNTRIES.length);
  });
});
