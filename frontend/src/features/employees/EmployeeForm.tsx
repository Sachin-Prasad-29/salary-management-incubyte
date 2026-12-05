import { Button, Group, Select, SimpleGrid, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { Save, UserPlus, X } from 'lucide-react';
import type { CreateEmployeeInput, UpdateEmployeeInput } from '../../api/types';

export type EmployeeFormValues = {
  employeeCode: string;
  fullName: string;
  email: string;
  jobTitle: string;
  department: string;
  country: string;
  employmentType: string;
  hireDate: string;
  salary: number | string;
};

export type EmployeeFormProps = {
  mode: 'create' | 'edit';
  onSubmit: (values: CreateEmployeeInput | UpdateEmployeeInput) => void | Promise<void>;
  onCancel?: () => void;
  countries: { code: string; name: string; currency?: string }[];
  departments: string[];
  jobTitles: string[];
  employmentTypes: string[];
  submitting?: boolean;
  initialValues?: Partial<EmployeeFormValues>;
};

function employmentLabel(type: string): string {
  switch (type) {
    case 'FULL_TIME':
      return 'Full-time';
    case 'PART_TIME':
      return 'Part-time';
    case 'CONTRACT':
      return 'Contract';
    default:
      return type;
  }
}

export function EmployeeForm({
  mode,
  onSubmit,
  onCancel,
  countries,
  departments,
  jobTitles,
  employmentTypes,
  submitting = false,
  initialValues,
}: EmployeeFormProps) {
  const isCreate = mode === 'create';

  const form = useForm<EmployeeFormValues>({
    initialValues: {
      employeeCode: '',
      fullName: '',
      email: '',
      jobTitle: '',
      department: '',
      country: '',
      employmentType: '',
      hireDate: '',
      salary: '',
      ...initialValues,
    },
    validate: {
      employeeCode: (value) => (value.trim() ? null : 'Employee code is required'),
      fullName: (value) => (value.trim() ? null : 'Full name is required'),
      email: (value) => (/^\S+@\S+\.\S+$/.test(value.trim()) ? null : 'Invalid email'),
      jobTitle: (value) => (value.trim() ? null : 'Job title is required'),
      department: (value) => (value.trim() ? null : 'Department is required'),
      country: (value) => (isCreate && !value ? 'Country is required' : null),
      employmentType: (value) => (value ? null : 'Employment type is required'),
      hireDate: (value) =>
        /^\d{4}-\d{2}-\d{2}$/.test(value) ? null : 'Hire date is required',
      salary: (value) => {
        if (!isCreate) return null;
        const amount = typeof value === 'number' ? value : Number(value);
        if (!Number.isFinite(amount) || amount <= 0) {
          return 'Salary must be greater than 0';
        }
        return null;
      },
    },
  });

  return (
    <form
      aria-label="Employee form"
      onSubmit={form.onSubmit(async (values) => {
        if (isCreate) {
          await onSubmit({
            employeeCode: values.employeeCode.trim(),
            fullName: values.fullName.trim(),
            email: values.email.trim(),
            jobTitle: values.jobTitle.trim(),
            department: values.department.trim(),
            country: values.country,
            employmentType: values.employmentType,
            hireDate: values.hireDate,
            salary: Number(values.salary),
          });
          return;
        }

        await onSubmit({
          employeeCode: values.employeeCode.trim(),
          fullName: values.fullName.trim(),
          email: values.email.trim(),
          jobTitle: values.jobTitle.trim(),
          department: values.department.trim(),
          employmentType: values.employmentType,
          hireDate: values.hireDate,
        });
      })}
    >
      <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
        <TextInput
          label="Employee code"
          placeholder="EMP-XXXXX"
          disabled={!isCreate && Boolean(initialValues?.employeeCode)}
          {...form.getInputProps('employeeCode')}
        />
        <TextInput label="Full name" {...form.getInputProps('fullName')} />
        <TextInput label="Email" {...form.getInputProps('email')} />
        <Select
          label="Job title"
          data={jobTitles.map((title) => ({ value: title, label: title }))}
          searchable
          value={form.values.jobTitle || null}
          onChange={(value) => form.setFieldValue('jobTitle', value ?? '')}
          error={form.errors.jobTitle}
        />
        <Select
          label="Department"
          data={departments.map((name) => ({ value: name, label: name }))}
          searchable
          value={form.values.department || null}
          onChange={(value) => form.setFieldValue('department', value ?? '')}
          error={form.errors.department}
        />
        <Select
          label="Country"
          data={countries.map((c) => ({ value: c.code, label: c.name }))}
          disabled={!isCreate}
          searchable
          value={form.values.country || null}
          onChange={(value) => form.setFieldValue('country', value ?? '')}
          error={form.errors.country}
        />
        <Select
          label="Employment type"
          data={employmentTypes.map((type) => ({
            value: type,
            label: employmentLabel(type),
          }))}
          value={form.values.employmentType || null}
          onChange={(value) => form.setFieldValue('employmentType', value ?? '')}
          error={form.errors.employmentType}
        />
        <TextInput
          label="Hire date"
          placeholder="YYYY-MM-DD"
          {...form.getInputProps('hireDate')}
        />
        {isCreate ? (
          <TextInput
            label="Starting salary"
            placeholder="Local currency amount"
            inputMode="decimal"
            {...form.getInputProps('salary')}
          />
        ) : null}
      </SimpleGrid>

      <Group justify="flex-end" mt="lg" gap="sm">
        {onCancel ? (
          <Button
            type="button"
            variant="default"
            leftSection={<X size={16} />}
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </Button>
        ) : null}
        <Button
          type="submit"
          leftSection={isCreate ? <UserPlus size={16} /> : <Save size={16} />}
          loading={submitting}
        >
          {isCreate ? 'Add employee' : 'Save changes'}
        </Button>
      </Group>
    </form>
  );
}
