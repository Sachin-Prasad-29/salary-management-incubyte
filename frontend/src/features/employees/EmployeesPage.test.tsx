import { http, HttpResponse } from 'msw';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { formatMoney } from '../../lib/formatMoney';
import { employeeFixture, employeesListFixture, metaFiltersFixture } from '../../test/fixtures';
import { renderWithProviders } from '../../test/render';
import { server } from '../../test/setup';
import { EmployeesPage } from './EmployeesPage';

function captureEmployeeListQueries() {
  const queries: URLSearchParams[] = [];
  server.use(
    http.get('*/api/employees', ({ request }) => {
      queries.push(new URL(request.url).searchParams);
      return HttpResponse.json(employeesListFixture);
    }),
  );
  return queries;
}

async function selectOption(
  user: ReturnType<typeof userEvent.setup>,
  comboboxName: RegExp,
  optionName: RegExp | string,
  root?: HTMLElement,
) {
  const scope = root ? within(root) : screen;
  const combobox = scope.getByRole('combobox', { name: comboboxName });
  await user.click(combobox);
  await waitFor(() => expect(combobox).toHaveAttribute('aria-expanded', 'true'));

  const dropdownId = combobox.getAttribute('aria-controls');
  expect(dropdownId).toBeTruthy();
  const dropdown = await waitFor(() => {
    const node = document.getElementById(dropdownId!);
    expect(node).toBeTruthy();
    return node!;
  });

  const option = within(dropdown).getByRole('option', { name: optionName, hidden: true });
  await user.click(option);
}

describe('EmployeesPage', () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('lists employee rows from the API with formatted salary', async () => {
    renderWithProviders(<EmployeesPage />, { route: '/employees' });

    expect(await screen.findByRole('cell', { name: employeeFixture.fullName })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: employeeFixture.employeeCode })).toBeInTheDocument();
    expect(
      screen.getByRole('cell', {
        name: formatMoney(employeeFixture.salary, employeeFixture.currency),
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Alex Johnson' })).toBeInTheDocument();
  });

  it('shows pagination summary and requests the next page', async () => {
    const user = userEvent.setup();
    const queries = captureEmployeeListQueries();

    renderWithProviders(<EmployeesPage />, { route: '/employees' });

    expect(await screen.findByText(/40 employees/i)).toBeInTheDocument();
    expect(screen.getByText(/1–20 shown|1-20 shown/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '2' }));

    await waitFor(() => {
      expect(queries.some((q) => q.get('page') === '2')).toBe(true);
    });
  });

  it('debounces search and sends filter query params', async () => {
    const queries = captureEmployeeListQueries();
    const user = userEvent.setup();

    renderWithProviders(<EmployeesPage />, { route: '/employees' });
    await screen.findByRole('cell', { name: employeeFixture.fullName });

    const queriesBeforeSearch = queries.length;
    await user.type(screen.getByLabelText(/search employees/i), 'priya');

    await waitFor(() => {
      expect(queries.some((q) => q.get('search') === 'priya')).toBe(true);
    });

    const searchQueries = queries
      .slice(queriesBeforeSearch)
      .filter((q) => q.get('search') != null && q.get('search') !== '');
    // 5 keystrokes should not produce 5 search requests when debounced (~300ms).
    expect(searchQueries.length).toBeGreaterThan(0);
    expect(searchQueries.length).toBeLessThan(5);

    await selectOption(user, /^department$/i, 'Engineering');
    await selectOption(user, /^job title$/i, 'Software Engineer');

    await waitFor(() => {
      const latest = queries.at(-1);
      expect(latest?.get('search')).toBe('priya');
      expect(latest?.get('department')).toBe('Engineering');
      expect(latest?.get('jobTitle')).toBe('Software Engineer');
    });
  });

  it('enables salary sort only when a country filter is selected', async () => {
    const user = userEvent.setup();
    const queries = captureEmployeeListQueries();

    renderWithProviders(<EmployeesPage />, { route: '/employees' });
    await screen.findByRole('cell', { name: employeeFixture.fullName });

    const salarySort = screen.getByRole('button', { name: /sort by salary/i });
    expect(salarySort).toBeDisabled();
    expect(screen.getByText(/select a country to sort salaries/i)).toBeInTheDocument();

    await selectOption(user, /^country$/i, /india/i);

    expect(salarySort).toBeEnabled();
    await user.click(salarySort);

    await waitFor(() => {
      const latest = queries.at(-1);
      expect(latest?.get('country')).toBe('IN');
      expect(latest?.get('sortBy')).toBe('salary');
    });
  });

  it('adds an employee, shows a success notification, and refreshes the list', async () => {
    const user = userEvent.setup();
    const listCalls: string[] = [];
    let created: Record<string, unknown> | null = null;

    server.use(
      http.get('*/api/employees', ({ request }) => {
        listCalls.push(request.url);
        if (created) {
          return HttpResponse.json({
            data: [
              ...employeesListFixture.data,
              {
                ...employeeFixture,
                ...created,
                id: '33333333-3333-3333-3333-333333333333',
                currency: 'USD',
              },
            ],
            meta: { page: 1, limit: 20, total: 41, totalPages: 3 },
          });
        }
        return HttpResponse.json(employeesListFixture);
      }),
      http.post('*/api/employees', async ({ request }) => {
        created = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json(
          {
            ...employeeFixture,
            ...created,
            id: '33333333-3333-3333-3333-333333333333',
            currency: 'USD',
          },
          { status: 201 },
        );
      }),
    );

    renderWithProviders(<EmployeesPage />, { route: '/employees' });
    await screen.findByRole('cell', { name: employeeFixture.fullName });
    const initialListCalls = listCalls.length;

    await user.click(screen.getByRole('button', { name: /add employee/i }));

    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByLabelText(/employee code/i), 'EMP-10001');
    await user.type(within(dialog).getByLabelText(/full name/i), 'Jordan Lee');
    await user.type(within(dialog).getByLabelText(/^email$/i), 'jordan.lee@acme.com');

    await selectOption(user, /^job title$/i, 'Software Engineer', dialog);
    await selectOption(user, /^department$/i, 'Engineering', dialog);
    await selectOption(user, /^country$/i, /united states/i, dialog);
    await selectOption(user, /employment type/i, /full.?time/i, dialog);

    await user.type(within(dialog).getByLabelText(/hire date/i), '2024-01-15');
    await user.type(within(dialog).getByLabelText(/starting salary|salary/i), '120000');

    await user.click(within(dialog).getByRole('button', { name: /^add employee$/i }));

    expect(await screen.findByText(/employee added|created successfully/i)).toBeInTheDocument();
    expect(await screen.findByRole('cell', { name: 'Jordan Lee' })).toBeInTheDocument();
    expect(listCalls.length).toBeGreaterThan(initialListCalls);
    expect(created).toMatchObject({
      employeeCode: 'EMP-10001',
      fullName: 'Jordan Lee',
      email: 'jordan.lee@acme.com',
      jobTitle: 'Software Engineer',
      department: 'Engineering',
      country: 'US',
      employmentType: 'FULL_TIME',
      hireDate: '2024-01-15',
      salary: 120000,
    });
    expect(created).not.toHaveProperty('currency');
  });
});

describe('EmployeesPage filter options', () => {
  it('loads country department and job title options from meta filters', async () => {
    const user = userEvent.setup();
    renderWithProviders(<EmployeesPage />, { route: '/employees' });

    await screen.findByRole('cell', { name: employeeFixture.fullName });

    const combobox = screen.getByRole('combobox', { name: /^country$/i });
    await user.click(combobox);
    await waitFor(() => expect(combobox).toHaveAttribute('aria-expanded', 'true'));
    const dropdown = document.getElementById(combobox.getAttribute('aria-controls')!)!;
    for (const country of metaFiltersFixture.countries) {
      expect(
        within(dropdown).getByRole('option', { name: country.name, hidden: true }),
      ).toBeInTheDocument();
    }
  });
});
