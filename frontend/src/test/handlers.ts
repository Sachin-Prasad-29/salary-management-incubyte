import { http, HttpResponse } from 'msw';
import {
  employeeFixture,
  employeesListFixture,
  insightsSummaryFixture,
  metaFiltersFixture,
} from './fixtures';

const api = (path: string) => `*/api${path}`;

export const handlers = [
  http.get(api('/health'), () => HttpResponse.json({ status: 'ok', database: 'up' })),
  http.get(api('/meta/filters'), () => HttpResponse.json(metaFiltersFixture)),
  http.get(api('/employees'), () => HttpResponse.json(employeesListFixture)),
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
  http.get(api('/insights/summary'), () => HttpResponse.json(insightsSummaryFixture)),
];
