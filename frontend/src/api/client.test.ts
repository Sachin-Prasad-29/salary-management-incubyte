import { describe, expect, it } from 'vitest';
import { ApiError, apiFetch, buildQuery } from './client';
import { server } from '../test/setup';
import { http, HttpResponse } from 'msw';

describe('buildQuery', () => {
  it('builds a query string from defined params', () => {
    expect(buildQuery({ page: 1, search: 'priya', country: 'IN' })).toBe(
      'page=1&search=priya&country=IN',
    );
  });

  it('omits undefined, null and empty string values', () => {
    expect(buildQuery({ page: 2, search: '', country: undefined, department: null })).toBe(
      'page=2',
    );
  });

  it('encodes special characters', () => {
    // URLSearchParams uses application/x-www-form-urlencoded: space → '+'
    expect(buildQuery({ search: 'a & b' })).toBe('search=a+%26+b');
  });
});

describe('apiFetch', () => {
  it('returns parsed JSON on success', async () => {
    const data = await apiFetch<{ status: string }>('/health');
    expect(data).toEqual({ status: 'ok', database: 'up' });
  });

  it('throws ApiError with server message string', async () => {
    server.use(
      http.get('*/api/employees/missing', () =>
        HttpResponse.json(
          { statusCode: 404, message: 'Employee not found', error: 'Not Found' },
          { status: 404 },
        ),
      ),
    );

    const err = await apiFetch('/employees/missing').catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    if (!(err instanceof ApiError)) throw err;
    expect(err.statusCode).toBe(404);
    expect(err.message).toBe('Employee not found');
  });

  it('joins array validation messages', async () => {
    server.use(
      http.post('*/api/employees', () =>
        HttpResponse.json(
          {
            statusCode: 400,
            message: ['email must be an email', 'salary must be a positive number'],
            error: 'Bad Request',
          },
          { status: 400 },
        ),
      ),
    );

    const err = await apiFetch('/employees', { method: 'POST', body: '{}' }).catch(
      (e: unknown) => e,
    );
    expect(err).toBeInstanceOf(ApiError);
    if (!(err instanceof ApiError)) throw err;
    expect(err.message).toBe('email must be an email; salary must be a positive number');
  });
});
