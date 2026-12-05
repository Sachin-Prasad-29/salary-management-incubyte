import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { employeeFixture } from '../../test/fixtures';
import { renderWithProviders } from '../../test/render';
import { ChangeSalaryModal } from './ChangeSalaryModal';

const employee = {
  id: employeeFixture.id,
  fullName: employeeFixture.fullName,
  country: employeeFixture.country,
  currency: employeeFixture.currency,
  salary: employeeFixture.salary,
};

describe('ChangeSalaryModal', () => {
  it('requires a reason and does not submit without one', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    renderWithProviders(
      <ChangeSalaryModal opened onClose={vi.fn()} employee={employee} onSubmit={onSubmit} />,
    );

    await user.type(screen.getByLabelText(/new salary/i), '2000000');
    await user.type(screen.getByLabelText(/effective date/i), '2025-04-01');
    await user.click(screen.getByRole('button', { name: /save salary change|submit/i }));

    expect(await screen.findByText('Reason is required')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('rejects a reason shorter than 3 characters', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    renderWithProviders(
      <ChangeSalaryModal opened onClose={vi.fn()} employee={employee} onSubmit={onSubmit} />,
    );

    await user.type(screen.getByLabelText(/new salary/i), '2000000');
    await user.type(screen.getByLabelText(/effective date/i), '2025-04-01');
    await user.type(screen.getByLabelText(/^reason$/i), 'ab');
    await user.click(screen.getByRole('button', { name: /save salary change|submit/i }));

    expect(await screen.findByText('Reason must be at least 3 characters')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits new salary, reason and effective date', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    renderWithProviders(
      <ChangeSalaryModal opened onClose={vi.fn()} employee={employee} onSubmit={onSubmit} />,
    );

    await user.type(screen.getByLabelText(/new salary/i), '2000000');
    await user.type(screen.getByLabelText(/effective date/i), '2025-04-01');
    await user.type(screen.getByLabelText(/^reason$/i), 'Annual appraisal');
    await user.click(screen.getByRole('button', { name: /save salary change|submit/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        newSalary: 2000000,
        reason: 'Annual appraisal',
        effectiveDate: '2025-04-01',
      });
    });
  });

  it('shows a server error message from props', async () => {
    renderWithProviders(
      <ChangeSalaryModal
        opened
        onClose={vi.fn()}
        employee={employee}
        onSubmit={vi.fn()}
        serverError="newSalary must be different from the current salary"
      />,
    );

    expect(
      await screen.findByText(/must be different from the current salary/i),
    ).toBeInTheDocument();
  });
});
