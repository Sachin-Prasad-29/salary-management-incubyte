import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { metaFiltersFixture } from '../../test/fixtures';
import { renderWithProviders } from '../../test/render';
import { EmployeeForm } from './EmployeeForm';

const filterProps = {
  countries: metaFiltersFixture.countries,
  departments: metaFiltersFixture.departments,
  jobTitles: metaFiltersFixture.jobTitles,
  employmentTypes: metaFiltersFixture.employmentTypes,
};

describe('EmployeeForm', () => {
  it('shows validation messages and does not submit when required fields are empty', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    renderWithProviders(<EmployeeForm mode="create" onSubmit={onSubmit} {...filterProps} />);

    await user.click(screen.getByRole('button', { name: /add employee|save|submit/i }));

    expect(await screen.findByText(/employee code is required|required/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('rejects an invalid email', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    renderWithProviders(<EmployeeForm mode="create" onSubmit={onSubmit} {...filterProps} />);

    await user.type(screen.getByLabelText(/employee code/i), 'EMP-10001');
    await user.type(screen.getByLabelText(/full name/i), 'Jordan Lee');
    await user.type(screen.getByLabelText(/^email$/i), 'not-an-email');
    await user.click(screen.getByLabelText(/^job title$/i));
    await user.click(await screen.findByRole('option', { name: 'Software Engineer' }));
    await user.click(screen.getByLabelText(/^department$/i));
    await user.click(await screen.findByRole('option', { name: 'Engineering' }));
    await user.click(screen.getByLabelText(/^country$/i));
    await user.click(await screen.findByRole('option', { name: /india/i }));
    await user.click(screen.getByLabelText(/employment type/i));
    await user.click(await screen.findByRole('option', { name: /full.?time/i }));
    await user.type(screen.getByLabelText(/hire date/i), '2024-01-15');
    await user.type(screen.getByLabelText(/starting salary|salary/i), '1500000');

    await user.click(screen.getByRole('button', { name: /add employee|save|submit/i }));

    expect(await screen.findByText(/invalid email|must be an email/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('rejects a non-positive salary', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    renderWithProviders(<EmployeeForm mode="create" onSubmit={onSubmit} {...filterProps} />);

    await user.type(screen.getByLabelText(/employee code/i), 'EMP-10001');
    await user.type(screen.getByLabelText(/full name/i), 'Jordan Lee');
    await user.type(screen.getByLabelText(/^email$/i), 'jordan.lee@acme.com');
    await user.click(screen.getByLabelText(/^job title$/i));
    await user.click(await screen.findByRole('option', { name: 'Software Engineer' }));
    await user.click(screen.getByLabelText(/^department$/i));
    await user.click(await screen.findByRole('option', { name: 'Engineering' }));
    await user.click(screen.getByLabelText(/^country$/i));
    await user.click(await screen.findByRole('option', { name: /india/i }));
    await user.click(screen.getByLabelText(/employment type/i));
    await user.click(await screen.findByRole('option', { name: /full.?time/i }));
    await user.type(screen.getByLabelText(/hire date/i), '2024-01-15');
    await user.type(screen.getByLabelText(/starting salary|salary/i), '0');

    await user.click(screen.getByRole('button', { name: /add employee|save|submit/i }));

    expect(await screen.findByText(/salary must be|positive|greater than 0/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits the create payload without a currency field', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    renderWithProviders(<EmployeeForm mode="create" onSubmit={onSubmit} {...filterProps} />);

    await user.type(screen.getByLabelText(/employee code/i), 'EMP-10001');
    await user.type(screen.getByLabelText(/full name/i), 'Jordan Lee');
    await user.type(screen.getByLabelText(/^email$/i), 'jordan.lee@acme.com');
    await user.click(screen.getByLabelText(/^job title$/i));
    await user.click(await screen.findByRole('option', { name: 'Software Engineer' }));
    await user.click(screen.getByLabelText(/^department$/i));
    await user.click(await screen.findByRole('option', { name: 'Engineering' }));
    await user.click(screen.getByLabelText(/^country$/i));
    await user.click(await screen.findByRole('option', { name: /india/i }));
    await user.click(screen.getByLabelText(/employment type/i));
    await user.click(await screen.findByRole('option', { name: /full.?time/i }));
    await user.type(screen.getByLabelText(/hire date/i), '2024-01-15');
    await user.type(screen.getByLabelText(/starting salary|salary/i), '1500000');

    await user.click(screen.getByRole('button', { name: /add employee|save|submit/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });

    expect(onSubmit).toHaveBeenCalledWith({
      employeeCode: 'EMP-10001',
      fullName: 'Jordan Lee',
      email: 'jordan.lee@acme.com',
      jobTitle: 'Software Engineer',
      department: 'Engineering',
      country: 'IN',
      employmentType: 'FULL_TIME',
      hireDate: '2024-01-15',
      salary: 1500000,
    });
    expect(onSubmit.mock.calls[0][0]).not.toHaveProperty('currency');
  });
});
