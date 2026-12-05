import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { DataSource } from 'typeorm';
import { insertEmployee, resetDatabase } from './utils/factories';
import { createTestApp } from './utils/test-app';

const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000';

function validPayload(overrides: Record<string, unknown> = {}) {
  return {
    employeeCode: 'EMP-10001',
    fullName: 'Priya Sharma',
    email: 'priya.sharma@acme.com',
    jobTitle: 'Software Engineer',
    department: 'Engineering',
    country: 'IN',
    employmentType: 'FULL_TIME',
    hireDate: '2024-01-15',
    salary: 1_500_000,
    ...overrides,
  };
}

interface EmployeeBody {
  id: string;
  fullName: string;
  salary: number;
}

describe('Employees API', () => {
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

  const names = (body: { data: EmployeeBody[] }) =>
    body.data.map((employee) => employee.fullName);

  describe('POST /api/employees', () => {
    it('creates an employee with the currency derived from the country', async () => {
      const response = await http
        .post('/api/employees')
        .send(validPayload())
        .expect(201);

      expect(response.body).toEqual({
        id: expect.any(String),
        ...validPayload(),
        currency: 'INR',
        createdAt: expect.any(String),
        updatedAt: expect.any(String),
      });
    });

    it('records an "Initial salary" history entry', async () => {
      const created = await http
        .post('/api/employees')
        .send(validPayload())
        .expect(201);

      const history = await http
        .get(`/api/employees/${created.body.id}/salary-history`)
        .expect(200);

      expect(history.body).toEqual([
        expect.objectContaining({
          previousSalary: null,
          newSalary: 1_500_000,
          currency: 'INR',
          effectiveDate: '2024-01-15',
          reason: 'Initial salary',
        }),
      ]);
    });

    it.each([
      ['a missing name', { fullName: undefined }],
      ['an invalid email', { email: 'not-an-email' }],
      ['an unsupported country', { country: 'XX' }],
      ['a non-positive salary', { salary: 0 }],
      ['a client-supplied currency', { currency: 'USD' }],
    ])('rejects %s with 400', async (_case, overrides) => {
      await http
        .post('/api/employees')
        .send(validPayload(overrides))
        .expect(400);
    });

    it('rejects a duplicate employee code with 409', async () => {
      await insertEmployee(app, { employeeCode: 'EMP-10001' });

      await http.post('/api/employees').send(validPayload()).expect(409);
    });

    it('rejects a duplicate email with 409', async () => {
      await insertEmployee(app, { email: 'priya.sharma@acme.com' });

      await http.post('/api/employees').send(validPayload()).expect(409);
    });
  });

  describe('GET /api/employees/:id', () => {
    it('returns the employee', async () => {
      const employee = await insertEmployee(app, { fullName: 'Akira Tanaka' });

      const response = await http
        .get(`/api/employees/${employee.id}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: employee.id,
        fullName: 'Akira Tanaka',
      });
    });

    it('returns 404 for an unknown id', async () => {
      await http.get(`/api/employees/${UNKNOWN_ID}`).expect(404);
    });

    it('returns 400 for an id that is not a UUID', async () => {
      await http.get('/api/employees/not-a-uuid').expect(400);
    });
  });

  describe('GET /api/employees', () => {
    it('returns the first page sorted by name with pagination metadata', async () => {
      await insertEmployee(app, { fullName: 'Charlie' });
      await insertEmployee(app, { fullName: 'Alice' });
      await insertEmployee(app, { fullName: 'Bob' });

      const response = await http.get('/api/employees?limit=2').expect(200);

      expect(names(response.body)).toEqual(['Alice', 'Bob']);
      expect(response.body.meta).toEqual({
        page: 1,
        limit: 2,
        total: 3,
        totalPages: 2,
      });
    });

    it('returns the requested page', async () => {
      await insertEmployee(app, { fullName: 'Charlie' });
      await insertEmployee(app, { fullName: 'Alice' });
      await insertEmployee(app, { fullName: 'Bob' });

      const response = await http
        .get('/api/employees?page=2&limit=2')
        .expect(200);

      expect(names(response.body)).toEqual(['Charlie']);
    });

    it('defaults to 20 employees per page', async () => {
      const response = await http.get('/api/employees').expect(200);

      expect(response.body).toEqual({
        data: [],
        meta: { page: 1, limit: 20, total: 0, totalPages: 0 },
      });
    });

    it.each([
      ['a limit above 100', 'limit=101'],
      ['a page below 1', 'page=0'],
      ['an unknown sort field', 'sortBy=password'],
      ['an unsupported country', 'country=XX'],
    ])('rejects %s with 400', async (_case, query) => {
      await http.get(`/api/employees?${query}`).expect(400);
    });

    describe('search', () => {
      beforeEach(async () => {
        await insertEmployee(app, {
          fullName: 'Priya Sharma',
          email: 'p.sharma@acme.test',
          employeeCode: 'EMP-00001',
        });
        await insertEmployee(app, {
          fullName: 'John Smith',
          email: 'john.smith@acme.test',
          employeeCode: 'EMP-00002',
        });
        await insertEmployee(app, {
          fullName: 'Akira Tanaka',
          email: 'akira@acme.test',
          employeeCode: 'EMP-00777',
        });
      });

      it.each([
        ['name', 'PRIYA', 'Priya Sharma'],
        ['email', 'john.smith@', 'John Smith'],
        ['employee code', 'emp-00777', 'Akira Tanaka'],
      ])(
        'matches by %s, case-insensitively',
        async (_field, term, expected) => {
          const response = await http
            .get('/api/employees')
            .query({ search: term })
            .expect(200);

          expect(names(response.body)).toEqual([expected]);
        },
      );
    });

    it('filters by country, department and job title together', async () => {
      await insertEmployee(app, { fullName: 'Match' });
      await insertEmployee(app, {
        fullName: 'Other dept',
        department: 'Sales',
      });
      await insertEmployee(app, { fullName: 'Other country', country: 'US' });
      await insertEmployee(app, {
        fullName: 'Other title',
        jobTitle: 'Manager',
      });

      const response = await http
        .get('/api/employees')
        .query({
          country: 'IN',
          department: 'Engineering',
          jobTitle: 'Software Engineer',
        })
        .expect(200);

      expect(names(response.body)).toEqual(['Match']);
      expect(response.body.meta.total).toBe(1);
    });

    it('sorts by salary descending', async () => {
      await insertEmployee(app, { country: 'US', salary: 100_000 });
      await insertEmployee(app, { country: 'US', salary: 300_000 });
      await insertEmployee(app, { country: 'US', salary: 200_000 });

      const response = await http
        .get('/api/employees')
        .query({ country: 'US', sortBy: 'salary', sortOrder: 'desc' })
        .expect(200);

      expect(
        response.body.data.map((employee: EmployeeBody) => employee.salary),
      ).toEqual([300_000, 200_000, 100_000]);
    });
  });

  describe('PATCH /api/employees/:id', () => {
    it('updates non-salary fields', async () => {
      const employee = await insertEmployee(app);

      const response = await http
        .patch(`/api/employees/${employee.id}`)
        .send({ jobTitle: 'Senior Software Engineer', department: 'Platform' })
        .expect(200);

      expect(response.body).toMatchObject({
        jobTitle: 'Senior Software Engineer',
        department: 'Platform',
      });
      const reloaded = await http
        .get(`/api/employees/${employee.id}`)
        .expect(200);
      expect(reloaded.body.jobTitle).toBe('Senior Software Engineer');
    });

    it.each([
      ['salary', { salary: 2_000_000 }],
      ['country', { country: 'US' }],
    ])('rejects a change to %s with 400', async (_field, body) => {
      const employee = await insertEmployee(app);

      await http.patch(`/api/employees/${employee.id}`).send(body).expect(400);
    });

    it('returns 404 for an unknown id', async () => {
      await http
        .patch(`/api/employees/${UNKNOWN_ID}`)
        .send({ jobTitle: 'Manager' })
        .expect(404);
    });

    it('rejects an email that belongs to another employee with 409', async () => {
      await insertEmployee(app, { email: 'taken@acme.test' });
      const employee = await insertEmployee(app);

      await http
        .patch(`/api/employees/${employee.id}`)
        .send({ email: 'taken@acme.test' })
        .expect(409);
    });
  });

  describe('DELETE /api/employees/:id', () => {
    it('deletes the employee and their salary history', async () => {
      const created = await http
        .post('/api/employees')
        .send(validPayload())
        .expect(201);

      await http.delete(`/api/employees/${created.body.id}`).expect(204);

      await http.get(`/api/employees/${created.body.id}`).expect(404);
      const [{ count }] = await app
        .get(DataSource)
        .query(
          'SELECT count(*)::int AS count FROM salary_history WHERE employee_id = $1',
          [created.body.id],
        );
      expect(count).toBe(0);
    });

    it('returns 404 for an unknown id', async () => {
      await http.delete(`/api/employees/${UNKNOWN_ID}`).expect(404);
    });
  });
});
