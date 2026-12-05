import { http, HttpResponse } from 'msw/http';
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
  http.get(api('/insights/summary'), () => HttpResponse.json(insightsSummaryFixture)),
];
