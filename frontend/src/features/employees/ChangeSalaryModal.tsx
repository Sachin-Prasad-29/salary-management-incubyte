import { Alert, Button, Group, Modal, Stack, Text, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { Save, X } from 'lucide-react';
import { useEffect } from 'react';
import { formatMoney } from '../../lib/formatMoney';

export type ChangeSalaryValues = {
  newSalary: number;
  reason: string;
  effectiveDate: string;
};

export type ChangeSalaryModalProps = {
  opened: boolean;
  onClose: () => void;
  employee: {
    id: string;
    fullName: string;
    country: string;
    currency: string;
    salary: number;
  };
  onSubmit: (values: ChangeSalaryValues) => void | Promise<void>;
  submitting?: boolean;
  serverError?: string | null;
};

type FormValues = {
  newSalary: string;
  reason: string;
  effectiveDate: string;
};

export function ChangeSalaryModal({
  opened,
  onClose,
  employee,
  onSubmit,
  submitting = false,
  serverError = null,
}: ChangeSalaryModalProps) {
  const form = useForm<FormValues>({
    initialValues: {
      newSalary: '',
      reason: '',
      effectiveDate: '',
    },
    validate: {
      newSalary: (value) => {
        const amount = Number(value);
        if (!Number.isFinite(amount) || amount <= 0) {
          return 'New salary must be greater than 0';
        }
        return null;
      },
      effectiveDate: (value) =>
        /^\d{4}-\d{2}-\d{2}$/.test(value) ? null : 'Effective date is required',
      reason: (value) => {
        const trimmed = value.trim();
        if (!trimmed) return 'Reason is required';
        if (trimmed.length < 3) return 'Reason must be at least 3 characters';
        return null;
      },
    },
  });

  useEffect(() => {
    if (opened) {
      form.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reset only when opened
  }, [opened]);

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <div>
          <Text fw={600} size="lg">
            Change salary
          </Text>
          <Text size="sm" c="dimmed" fw={400}>
            {employee.fullName} · {employee.country} · {employee.currency}
          </Text>
        </div>
      }
      centered
      transitionProps={{ duration: 0 }}
    >
      <form
        onSubmit={form.onSubmit(async (values) => {
          await onSubmit({
            newSalary: Number(values.newSalary),
            reason: values.reason.trim(),
            effectiveDate: values.effectiveDate,
          });
        })}
      >
        <Stack gap="md">
          <Text size="sm" p="sm" style={{ background: '#EEF2F6', borderRadius: 8 }}>
            <Text span c="dimmed">
              Current annual salary{' '}
            </Text>
            <Text span fw={600}>
              {formatMoney(employee.salary, employee.currency)}
            </Text>
          </Text>

          <TextInput
            label="New salary"
            withAsterisk
            inputMode="decimal"
            {...form.getInputProps('newSalary')}
          />
          <TextInput
            label="Effective date"
            withAsterisk
            placeholder="YYYY-MM-DD"
            {...form.getInputProps('effectiveDate')}
          />
          <TextInput label="Reason" withAsterisk {...form.getInputProps('reason')} />

          {serverError ? (
            <Alert color="red" title="Could not save this change">
              {serverError}
            </Alert>
          ) : null}

          <Group justify="flex-end" gap="sm">
            <Button
              type="button"
              variant="default"
              leftSection={<X size={16} />}
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" leftSection={<Save size={16} />} loading={submitting}>
              Save salary change
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
