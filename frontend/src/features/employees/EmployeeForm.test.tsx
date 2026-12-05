import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { employeeFixture, metaFiltersFixture } from '../../test/fixtures';
import { renderWithProviders } from '../../test/render';
import { selectOption } from '../../test/selectOption';
import { EmployeeForm } from './EmployeeForm';

const filterProps = {
  countries: metaFiltersFixture.countries,
  departments: metaFiltersFixture.departments,
  jobTitles: metaFiltersFixture.jobTitles,
  employmentTypes: metaFiltersFixture.employmentTypes,
};

async function fillCreateFields(
  user: ReturnType<typeof userEvent.setup>,
  overrides: { email?: string; salary?: string } = {},
) {
  const form = within(screen.getByRole('form', { name: /employee form/i }));

  await user.type(form.getByLabelText(/employee code/i), 'EMP-10001');
  await user.type(form.getByLabelText(/full name/i), 'Jordan Lee');
  await user.type(form.getByLabelText(/^email$/i), overrides.email ?? 'jordan.lee@acme.com');

  await selectOption(user, /^job title$/i, 'Software Engineer');
  await selectOption(user, /^department$/i, 'Engineering');
  await selectOption(user, /^country$/i, /india/i);
  await selectOption(user, /employment type/i, /full.?time/i);

  await user.type(form.getByLabelText(/hire date/i), '2024-01-15');
  await user.type(form.getByLabelText(/starting salary|salary/i), overrides.salary ?? '1500000');
}

describe('EmployeeForm', () => {
  it('shows validation messages and does not submit when required fields are empty', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    renderWithProviders(<EmployeeForm mode="create" onSubmit={onSubmit} {...filterProps} />);

    await user.click(screen.getByRole('button', { name: /add employee|save|submit/i }));

    expect(await screen.findByText('Employee code is required')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('rejects an invalid email', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    renderWithProviders(<EmployeeForm mode="create" onSubmit={onSubmit} {...filterProps} />);
    await fillCreateFields(user, { email: 'not-an-email' });
    await user.click(screen.getByRole('button', { name: /add employee|save|submit/i }));

    expect(await screen.findByText(/invalid email|must be an email/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('rejects a non-positive salary', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    renderWithProviders(<EmployeeForm mode="create" onSubmit={onSubmit} {...filterProps} />);
    await fillCreateFields(user, { salary: '0' });
    await user.click(screen.getByRole('button', { name: /add employee|save|submit/i }));

    expect(await screen.findByText(/salary must be|positive|greater than 0/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits the create payload without a currency field', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    renderWithProviders(<EmployeeForm mode="create" onSubmit={onSubmit} {...filterProps} />);
    await fillCreateFields(user);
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

  it('in edit mode disables country and hides the salary field', () => {
    renderWithProviders(
      <EmployeeForm
        mode="edit"
        onSubmit={vi.fn()}
        {...filterProps}
        initialValues={{
          employeeCode: employeeFixture.employeeCode,
          fullName: employeeFixture.fullName,
          email: employeeFixture.email,
          jobTitle: employeeFixture.jobTitle,
          department: employeeFixture.department,
          country: employeeFixture.country,
          employmentType: employeeFixture.employmentType,
          hireDate: employeeFixture.hireDate,
        }}
      />,
    );

    expect(screen.getByRole('combobox', { name: /^country$/i })).toBeDisabled();
    expect(screen.queryByLabelText(/starting salary/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /save changes/i })).toBeInTheDocument();
  });

  it('submits an edit payload without salary', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    renderWithProviders(
      <EmployeeForm
        mode="edit"
        onSubmit={onSubmit}
        {...filterProps}
        initialValues={{
          employeeCode: employeeFixture.employeeCode,
          fullName: employeeFixture.fullName,
          email: employeeFixture.email,
          jobTitle: employeeFixture.jobTitle,
          department: employeeFixture.department,
          country: employeeFixture.country,
          employmentType: employeeFixture.employmentType,
          hireDate: employeeFixture.hireDate,
        }}
      />,
    );

    const nameInput = screen.getByLabelText(/full name/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'Priya Updated');
    await user.click(screen.getByRole('button', { name: /save changes/i }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0]).toMatchObject({
      fullName: 'Priya Updated',
      email: employeeFixture.email,
      jobTitle: employeeFixture.jobTitle,
      department: employeeFixture.department,
      employmentType: employeeFixture.employmentType,
      hireDate: employeeFixture.hireDate,
    });
    expect(onSubmit.mock.calls[0][0]).not.toHaveProperty('salary');
  });
});
