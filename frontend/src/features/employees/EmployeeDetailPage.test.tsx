import { http, HttpResponse } from 'msw';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { formatMoney } from '../../lib/formatMoney';
import { employeeFixture, salaryHistoryFixture } from '../../test/fixtures';
import { renderWithProviders } from '../../test/render';
import { selectOption } from '../../test/selectOption';
import { server } from '../../test/setup';
import { EmployeeDetailPage } from './EmployeeDetailPage';

function renderDetailPage(id = employeeFixture.id) {
  return renderWithProviders(
    <Routes>
      <Route path="/employees/:id" element={<EmployeeDetailPage />} />
      <Route path="/employees" element={<div>Employees list page</div>} />
    </Routes>,
    { route: `/employees/${id}` },
  );
}

describe('EmployeeDetailPage', () => {
  it('shows employee details and current salary with currency', async () => {
    renderDetailPage();

    expect(await screen.findByRole('heading', { name: employeeFixture.fullName })).toBeInTheDocument();
    expect(screen.getByText(employeeFixture.employeeCode)).toBeInTheDocument();
    expect(screen.getByText(employeeFixture.email)).toBeInTheDocument();
    expect(screen.getByText(employeeFixture.jobTitle)).toBeInTheDocument();
    expect(screen.getByText(employeeFixture.department)).toBeInTheDocument();
    expect(
      screen.getAllByText(formatMoney(employeeFixture.salary, employeeFixture.currency)).length,
    ).toBeGreaterThan(0);
  });

  it('shows salary history newest first', async () => {
    renderDetailPage();

    expect(await screen.findByRole('heading', { name: /salary history/i })).toBeInTheDocument();

    const appraisal = await screen.findByText('Annual appraisal');
    const initial = screen.getByText('Initial salary');
    expect(
      appraisal.compareDocumentPosition(initial) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    expect(screen.getAllByText(salaryHistoryFixture[0]!.effectiveDate).length).toBeGreaterThan(0);
    expect(screen.getAllByText(salaryHistoryFixture[1]!.effectiveDate).length).toBeGreaterThan(0);
  });

  it('edits non-salary fields with country read-only and refreshes details', async () => {
    const user = userEvent.setup();
    let patched: Record<string, unknown> | null = null;

    server.use(
      http.patch(`*/api/employees/${employeeFixture.id}`, async ({ request }) => {
        patched = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({
          ...employeeFixture,
          ...patched,
          fullName: patched.fullName ?? employeeFixture.fullName,
        });
      }),
    );

    renderDetailPage();
    expect(await screen.findByRole('heading', { name: employeeFixture.fullName })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^edit$/i }));

    const country = screen.getByRole('combobox', { name: /^country$/i });
    expect(country).toBeDisabled();
    expect(screen.queryByLabelText(/starting salary/i)).not.toBeInTheDocument();

    const nameInput = screen.getByLabelText(/full name/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'Priya S. Updated');

    await selectOption(user, /^department$/i, 'Product');
    await user.click(screen.getByRole('button', { name: /save changes/i }));

    expect(await screen.findByText(/saved|updated successfully/i)).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { name: /Priya S\. Updated/i }),
    ).toBeInTheDocument();
    expect(patched).toMatchObject({
      fullName: 'Priya S. Updated',
      department: 'Product',
    });
    expect(patched).not.toHaveProperty('salary');
    expect(patched).not.toHaveProperty('country');
  });

  it('changes salary, shows success, and refreshes history with the new entry on top', async () => {
    const user = userEvent.setup();
    let history = [...salaryHistoryFixture];

    server.use(
      http.get(`*/api/employees/${employeeFixture.id}/salary-history`, () =>
        HttpResponse.json(history),
      ),
      http.patch(`*/api/employees/${employeeFixture.id}/salary`, async ({ request }) => {
        const body = (await request.json()) as {
          newSalary: number;
          reason: string;
          effectiveDate: string;
        };
        history = [
          {
            id: 'cccccccc-cccc-cccc-cccc-cccccccccccc',
            previousSalary: employeeFixture.salary,
            newSalary: body.newSalary,
            currency: employeeFixture.currency,
            effectiveDate: body.effectiveDate,
            reason: body.reason,
            changedAt: '2025-04-02T12:00:00.000Z',
          },
          ...history,
        ];
        return HttpResponse.json({
          ...employeeFixture,
          salary: body.newSalary,
        });
      }),
    );

    renderDetailPage();
    expect(await screen.findByText('Annual appraisal')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /change salary/i }));

    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByLabelText(/new salary/i), '2100000');
    await user.type(within(dialog).getByLabelText(/effective date/i), '2025-05-01');
    await user.type(within(dialog).getByLabelText(/reason/i), 'Market adjustment');
    await user.click(within(dialog).getByRole('button', { name: /save salary change/i }));

    expect(await screen.findByText(/salary (updated|changed)|saved/i)).toBeInTheDocument();
    expect(await screen.findByText('Market adjustment')).toBeInTheDocument();

    const market = screen.getByText('Market adjustment');
    const appraisal = screen.getByText('Annual appraisal');
    expect(
      market.compareDocumentPosition(appraisal) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('shows a server error from change salary without clearing history', async () => {
    const user = userEvent.setup();

    server.use(
      http.patch(`*/api/employees/${employeeFixture.id}/salary`, () =>
        HttpResponse.json(
          {
            statusCode: 400,
            message: 'newSalary must be different from the current salary',
            error: 'Bad Request',
          },
          { status: 400 },
        ),
      ),
    );

    renderDetailPage();
    expect(await screen.findByText('Annual appraisal')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /change salary/i }));
    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByLabelText(/new salary/i), String(employeeFixture.salary));
    await user.type(within(dialog).getByLabelText(/effective date/i), '2025-05-01');
    await user.type(within(dialog).getByLabelText(/reason/i), 'No real change');
    await user.click(within(dialog).getByRole('button', { name: /save salary change/i }));

    expect(
      await screen.findByText(/must be different from the current salary/i),
    ).toBeInTheDocument();
    expect(screen.getByText('Annual appraisal')).toBeInTheDocument();
  });

  it('deletes the employee after confirmation and returns to the list', async () => {
    const user = userEvent.setup();
    const deleted: string[] = [];

    server.use(
      http.delete('*/api/employees/:id', ({ params, request }) => {
        const id = String(params.id ?? request.url.split('/').pop());
        deleted.push(id);
        return new HttpResponse(null, { status: 204 });
      }),
    );

    renderDetailPage();
    expect(await screen.findByRole('heading', { name: employeeFixture.fullName })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^delete$/i }));
    const confirm = await screen.findByRole('dialog', { name: /delete employee/i });
    expect(within(confirm).getByText(/cannot be undone/i)).toBeInTheDocument();
    await user.click(within(confirm).getByRole('button', { name: /^delete employee$/i }));

    expect(await screen.findByText(/employees list page/i)).toBeInTheDocument();
    expect(deleted).toEqual([employeeFixture.id]);
  });
});
