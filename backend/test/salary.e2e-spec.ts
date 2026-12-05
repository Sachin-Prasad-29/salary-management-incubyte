import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { resetDatabase } from './utils/factories';
import { createTestApp } from './utils/test-app';

const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000';

describe('Salary changes API', () => {
  let app: INestApplication<App>;
  let http: ReturnType<typeof request>;
  let employeeId: string;

  beforeAll(async () => {
    app = await createTestApp();
    http = request(app.getHttpServer());
  });

  beforeEach(async () => {
    await resetDatabase(app);
    const created = await http
      .post('/api/employees')
      .send({
        employeeCode: 'EMP-20001',
        fullName: 'Priya Sharma',
        email: 'priya.sharma@acme.com',
        jobTitle: 'Software Engineer',
        department: 'Engineering',
        country: 'IN',
        employmentType: 'FULL_TIME',
        hireDate: '2024-01-15',
        salary: 1_500_000,
      })
      .expect(201);
    employeeId = created.body.id;
  });

  afterAll(async () => {
    await app.close();
  });

  const changeSalary = (body: object, id = employeeId) =>
    http.patch(`/api/employees/${id}/salary`).send(body);

  describe('PATCH /api/employees/:id/salary', () => {
    it('updates the salary and returns the employee', async () => {
      const response = await changeSalary({
        newSalary: 1_800_000,
        reason: 'Annual appraisal',
        effectiveDate: '2025-04-01',
      }).expect(200);

      expect(response.body).toMatchObject({
        id: employeeId,
        salary: 1_800_000,
        currency: 'INR',
      });
    });

    it('records each change in the salary history, newest first', async () => {
      await changeSalary({
        newSalary: 1_800_000,
        reason: 'Annual appraisal',
        effectiveDate: '2025-04-01',
      }).expect(200);
      await changeSalary({
        newSalary: 2_000_000,
        reason: 'Promotion',
        effectiveDate: '2026-04-01',
      }).expect(200);

      const history = await http
        .get(`/api/employees/${employeeId}/salary-history`)
        .expect(200);

      expect(history.body).toEqual([
        expect.objectContaining({
          previousSalary: 1_800_000,
          newSalary: 2_000_000,
          reason: 'Promotion',
          effectiveDate: '2026-04-01',
        }),
        expect.objectContaining({
          previousSalary: 1_500_000,
          newSalary: 1_800_000,
          reason: 'Annual appraisal',
          effectiveDate: '2025-04-01',
        }),
        expect.objectContaining({
          previousSalary: null,
          newSalary: 1_500_000,
          reason: 'Initial salary',
        }),
      ]);
    });

    it.each([
      [
        'a missing reason',
        { newSalary: 1_800_000, effectiveDate: '2025-04-01' },
      ],
      [
        'a too-short reason',
        { newSalary: 1_800_000, reason: 'ab', effectiveDate: '2025-04-01' },
      ],
      [
        'a non-positive salary',
        { newSalary: 0, reason: 'Correction', effectiveDate: '2025-04-01' },
      ],
      [
        'an invalid effective date',
        { newSalary: 1_800_000, reason: 'Correction', effectiveDate: 'soon' },
      ],
    ])('rejects %s with 400', async (_case, body) => {
      await changeSalary(body).expect(400);
    });

    it('rejects a change to the current salary with 400', async () => {
      await changeSalary({
        newSalary: 1_500_000,
        reason: 'No-op',
        effectiveDate: '2025-04-01',
      }).expect(400);
    });

    it('returns 404 for an unknown employee', async () => {
      await changeSalary(
        {
          newSalary: 1_800_000,
          reason: 'Annual appraisal',
          effectiveDate: '2025-04-01',
        },
        UNKNOWN_ID,
      ).expect(404);
    });
  });

  describe('GET /api/employees/:id/salary-history', () => {
    it('returns 404 for an unknown employee', async () => {
      await http.get(`/api/employees/${UNKNOWN_ID}/salary-history`).expect(404);
    });
  });
});
