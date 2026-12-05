import { http, HttpResponse } from 'msw';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { formatMoney } from '../../lib/formatMoney';
import {
  insightsByCountryFixture,
  insightsByDepartmentFixture,
  insightsByJobTitleFixture,
  insightsSummaryFixture,
  metaFiltersFixture,
} from '../../test/fixtures';
import { renderWithProviders } from '../../test/render';
import { selectOption } from '../../test/selectOption';
import { server } from '../../test/setup';
import { InsightsPage } from './InsightsPage';

describe('InsightsPage', () => {
  it('renders summary cards with USD payroll stats and rates as-of', async () => {
    renderWithProviders(<InsightsPage />, { route: '/insights' });

    expect(await screen.findByRole('heading', { name: /^insights$/i })).toBeInTheDocument();

    expect(screen.getByText(/headcount/i)).toBeInTheDocument();
    expect(screen.getByText('10,000')).toBeInTheDocument();

    expect(screen.getByText(/^countries$/i)).toBeInTheDocument();
    expect(screen.getByText(String(insightsSummaryFixture.countryCount))).toBeInTheDocument();

    expect(screen.getByText(/total payroll \(usd\)/i)).toBeInTheDocument();
    expect(
      screen.getByText(formatMoney(insightsSummaryFixture.totalPayrollUsd, 'USD')),
    ).toBeInTheDocument();

    expect(screen.getByText(/average salary \(usd\)/i)).toBeInTheDocument();
    expect(
      screen.getByText(formatMoney(insightsSummaryFixture.averageSalaryUsd, 'USD')),
    ).toBeInTheDocument();

    expect(screen.getByText(/median salary \(usd\)/i)).toBeInTheDocument();
    expect(
      screen.getByText(formatMoney(insightsSummaryFixture.medianSalaryUsd, 'USD')),
    ).toBeInTheDocument();

    expect(
      screen.getByText(new RegExp(`exchange rates as of ${insightsSummaryFixture.exchangeRatesAsOf}`, 'i')),
    ).toBeInTheDocument();
  });

  it('renders pay-by-country table in local currency and a USD average chart', async () => {
    renderWithProviders(<InsightsPage />, { route: '/insights' });

    expect(await screen.findByRole('heading', { name: /pay by country/i })).toBeInTheDocument();

    const table = screen.getByRole('table', { name: /pay by country|by country/i });
    for (const row of insightsByCountryFixture) {
      expect(within(table).getByText(row.countryName)).toBeInTheDocument();
      expect(within(table).getByText(row.currency)).toBeInTheDocument();
      expect(within(table).getByText(String(row.headcount))).toBeInTheDocument();
      expect(
        within(table).getByText(formatMoney(row.averageSalary, row.currency)),
      ).toBeInTheDocument();
      expect(
        within(table).getByText(formatMoney(row.averageSalaryUsd, 'USD')),
      ).toBeInTheDocument();
    }

    expect(
      await screen.findByRole('heading', { name: /average salary by country/i }),
    ).toBeInTheDocument();
    expect(document.querySelector('.recharts-responsive-container')).toBeTruthy();
  });

  it('loads job-title insights for the selected country', async () => {
    const user = userEvent.setup();
    const countriesRequested: string[] = [];

    server.use(
      http.get('*/api/insights/by-job-title', ({ request }) => {
        const country = new URL(request.url).searchParams.get('country') ?? '';
        countriesRequested.push(country);
        return HttpResponse.json({
          ...insightsByJobTitleFixture,
          country,
          currency: country === 'US' ? 'USD' : 'INR',
        });
      }),
    );

    renderWithProviders(<InsightsPage />, { route: '/insights' });

    expect(await screen.findByRole('heading', { name: /pay by job title/i })).toBeInTheDocument();

    await selectOption(user, /^country$/i, /united states/i);

    await waitFor(() => {
      expect(countriesRequested).toContain('US');
    });

    const table = await screen.findByRole('table', { name: /job title/i });
    for (const item of insightsByJobTitleFixture.items) {
      expect(within(table).getByText(item.jobTitle)).toBeInTheDocument();
      expect(within(table).getByText(String(item.headcount))).toBeInTheDocument();
    }
  });

  it('defaults job-title insights to the first meta country and shows local-currency amounts', async () => {
    renderWithProviders(<InsightsPage />, { route: '/insights' });

    const defaultCountry = metaFiltersFixture.countries[0]!;
    expect(await screen.findByRole('heading', { name: /pay by job title/i })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByRole('combobox', { name: /^country$/i })).toHaveValue(
        defaultCountry.name,
      );
    });

    const table = screen.getByRole('table', { name: /job title/i });
    const first = insightsByJobTitleFixture.items[0]!;
    expect(
      within(table).getByText(
        formatMoney(first.averageSalary, insightsByJobTitleFixture.currency),
      ),
    ).toBeInTheDocument();
  });

  it('renders the departments chart with department names', async () => {
    renderWithProviders(<InsightsPage />, { route: '/insights' });

    expect(await screen.findByRole('heading', { name: /^departments$/i })).toBeInTheDocument();
    expect(screen.getByText(/average annual salary in usd/i)).toBeInTheDocument();

    for (const row of insightsByDepartmentFixture) {
      expect(await screen.findByText(row.department)).toBeInTheDocument();
    }

    const chartContainers = document.querySelectorAll('.recharts-responsive-container');
    expect(chartContainers.length).toBeGreaterThanOrEqual(2);
  });
});
