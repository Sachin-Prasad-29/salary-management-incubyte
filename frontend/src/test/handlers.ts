import { http, HttpResponse } from 'msw';
import {
  employeeFixture,
  employeesListFixture,
  insightsByCountryFixture,
  insightsByDepartmentFixture,
  insightsByJobTitleFixture,
  insightsSummaryFixture,
  metaFiltersFixture,
  salaryHistoryFixture,
} from './fixtures';

const api = (path: string) => `*/api${path}`;

export const handlers = [
  http.get(api('/health'), () => HttpResponse.json({ status: 'ok', database: 'up' })),
  http.get(api('/meta/filters'), () => HttpResponse.json(metaFiltersFixture)),
  http.get(api('/employees'), () => HttpResponse.json(employeesListFixture)),
  http.get(api('/employees/:id/salary-history'), () => HttpResponse.json(salaryHistoryFixture)),
  http.get(api('/employees/:id'), () => HttpResponse.json(employeeFixture)),
  http.post(api('/employees'), async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json(
      {
        ...employeeFixture,
        ...body,
        id: '33333333-3333-3333-3333-333333333333',
        currency: body.country === 'US' ? 'USD' : 'INR',
      },
      { status: 201 },
    );
  }),
  http.patch(api('/employees/:id/salary'), async ({ request }) => {
    const body = (await request.json()) as { newSalary: number };
    return HttpResponse.json({
      ...employeeFixture,
      salary: body.newSalary,
      updatedAt: '2025-04-01T00:00:00.000Z',
    });
  }),
  http.patch(api('/employees/:id'), async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({ ...employeeFixture, ...body });
  }),
  http.delete(api('/employees/:id'), () => new HttpResponse(null, { status: 204 })),
  http.get(api('/insights/summary'), () => HttpResponse.json(insightsSummaryFixture)),
  http.get(api('/insights/by-country'), () => HttpResponse.json(insightsByCountryFixture)),
  http.get(api('/insights/by-job-title'), ({ request }) => {
    const country = new URL(request.url).searchParams.get('country');
    if (!country) {
      return HttpResponse.json(
        { statusCode: 400, message: 'country should not be empty', error: 'Bad Request' },
        { status: 400 },
      );
    }
    return HttpResponse.json({
      ...insightsByJobTitleFixture,
      country,
      currency: country === 'US' ? 'USD' : 'INR',
    });
  }),
  http.get(api('/insights/by-department'), () => HttpResponse.json(insightsByDepartmentFixture)),
];
