import {
  Anchor,
  Badge,
  Button,
  Card,
  Group,
  Loader,
  Modal,
  SimpleGrid,
  Stack,
  Table,
  Text,
  Title,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { Banknote, Pencil, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ApiError } from '../../api/client';
import { formatMoney } from '../../lib/formatMoney';
import { ChangeSalaryModal } from './ChangeSalaryModal';
import { EmployeeForm } from './EmployeeForm';
import { useChangeSalary } from './hooks/useChangeSalary';
import { useDeleteEmployee } from './hooks/useDeleteEmployee';
import { useEmployee } from './hooks/useEmployee';
import { useMetaFilters } from './hooks/useMetaFilters';
import { useSalaryHistory } from './hooks/useSalaryHistory';
import { useUpdateEmployee } from './hooks/useUpdateEmployee';

export function EmployeeDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [salaryOpened, salaryModal] = useDisclosure(false);
  const [deleteOpened, deleteModal] = useDisclosure(false);
  const [salaryServerError, setSalaryServerError] = useState<string | null>(null);

  const employeeQuery = useEmployee(id);
  const historyQuery = useSalaryHistory(id);
  const filters = useMetaFilters();
  const updateEmployee = useUpdateEmployee(id);
  const changeSalary = useChangeSalary(id);
  const deleteEmployee = useDeleteEmployee();

  const employee = employeeQuery.data;
  const history = historyQuery.data ?? [];
  const countryName =
    filters.data?.countries.find((c) => c.code === employee?.country)?.name ?? employee?.country;

  if (employeeQuery.isLoading) {
    return (
      <Group justify="center" py="xl">
        <Loader />
      </Group>
    );
  }

  if (employeeQuery.isError || !employee) {
    return (
      <Stack gap="md">
        <Anchor component={Link} to="/employees" size="sm" fw={500}>
          ← Back to employees
        </Anchor>
        <Text c="red">
          {employeeQuery.error instanceof Error
            ? employeeQuery.error.message
            : 'Employee not found'}
        </Text>
      </Stack>
    );
  }

  return (
    <Stack gap="lg">
      <Anchor component={Link} to="/employees" size="sm" fw={500}>
        ← Back to employees
      </Anchor>

      <Group justify="space-between" align="flex-start">
        <div>
          <Text ff="monospace" size="xs" c="dimmed">
            {employee.employeeCode}
          </Text>
          <Title order={2} mt={4}>
            {employee.fullName}
          </Title>
          <Text size="sm" c="dimmed" mt={6}>
            {employee.jobTitle} · {employee.department}
          </Text>
        </div>
        <Group gap="sm">
          <Button
            variant="default"
            leftSection={<Pencil size={16} />}
            onClick={() => setEditing(true)}
          >
            Edit
          </Button>
          <Button
            leftSection={<Banknote size={16} />}
            onClick={() => {
              setSalaryServerError(null);
              salaryModal.open();
            }}
          >
            Change salary
          </Button>
          <Button
            variant="outline"
            color="danger"
            leftSection={<Trash2 size={16} />}
            onClick={deleteModal.open}
          >
            Delete
          </Button>
        </Group>
      </Group>

      <SimpleGrid cols={{ base: 1, xl: editing ? 1 : 1 }} spacing="lg">
        <Card padding={0}>
          <Group
            justify="space-between"
            px="md"
            py="sm"
            style={{ borderBottom: '1px solid #D9E0E7' }}
          >
            <div>
              <Text fw={600}>Employee details</Text>
              <Text size="sm" c="dimmed">
                Core employment profile and current payroll context.
              </Text>
            </div>
            <Badge color="teal" variant="light">
              Active
            </Badge>
          </Group>

          <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg" p="md">
            <div>
              <Text size="xs" c="dimmed" fw={500}>
                Email
              </Text>
              <Text size="sm" mt={4}>
                {employee.email}
              </Text>
            </div>
            <div>
              <Text size="xs" c="dimmed" fw={500}>
                Job title
              </Text>
              <Text size="sm" mt={4}>
                {employee.jobTitle}
              </Text>
            </div>
            <div>
              <Text size="xs" c="dimmed" fw={500}>
                Department
              </Text>
              <Text size="sm" mt={4}>
                {employee.department}
              </Text>
            </div>
            <div>
              <Text size="xs" c="dimmed" fw={500}>
                Country
              </Text>
              <Group gap="xs" mt={4}>
                <Text size="sm">{countryName}</Text>
                <Badge size="sm" variant="light" color="gray">
                  Locked
                </Badge>
              </Group>
            </div>
            <div>
              <Text size="xs" c="dimmed" fw={500}>
                Employment type
              </Text>
              <Text size="sm" mt={4}>
                {employee.employmentType.replaceAll('_', '-')}
              </Text>
            </div>
            <div>
              <Text size="xs" c="dimmed" fw={500}>
                Hire date
              </Text>
              <Text size="sm" mt={4} style={{ fontVariantNumeric: 'tabular-nums' }}>
                {employee.hireDate}
              </Text>
            </div>
          </SimpleGrid>

          <Group
            justify="space-between"
            mx="md"
            mb="md"
            p="md"
            style={{ background: '#EEF2F6', borderRadius: 8 }}
          >
            <div>
              <Text size="xs" c="dimmed" fw={500}>
                Current salary
              </Text>
              <Text fw={600} size="xl" mt={4} style={{ fontVariantNumeric: 'tabular-nums' }}>
                {formatMoney(employee.salary, employee.currency)}{' '}
                <Text span size="sm" fw={400} c="dimmed">
                  {employee.currency} / year
                </Text>
              </Text>
            </div>
          </Group>
        </Card>

        {editing ? (
          <Card>
            <Text fw={600} mb={4}>
              Editing details
            </Text>
            <Text size="sm" c="dimmed" mb="md">
              Non-salary fields are editable. Country and salary are managed separately.
            </Text>
            <EmployeeForm
              mode="edit"
              countries={filters.data?.countries ?? []}
              departments={filters.data?.departments ?? []}
              jobTitles={filters.data?.jobTitles ?? []}
              employmentTypes={filters.data?.employmentTypes ?? []}
              submitting={updateEmployee.isPending}
              initialValues={{
                employeeCode: employee.employeeCode,
                fullName: employee.fullName,
                email: employee.email,
                jobTitle: employee.jobTitle,
                department: employee.department,
                country: employee.country,
                employmentType: employee.employmentType,
                hireDate: employee.hireDate,
              }}
              onCancel={() => setEditing(false)}
              onSubmit={async (values) => {
                try {
                  await updateEmployee.mutateAsync({
                    employeeCode: values.employeeCode,
                    fullName: values.fullName,
                    email: values.email,
                    jobTitle: values.jobTitle,
                    department: values.department,
                    employmentType: values.employmentType,
                    hireDate: values.hireDate,
                  });
                  notifications.show({
                    color: 'teal',
                    message: 'Employee updated successfully',
                  });
                  setEditing(false);
                } catch (error) {
                  notifications.show({
                    color: 'red',
                    title: 'Could not save changes',
                    message: error instanceof ApiError ? error.message : 'Request failed',
                  });
                }
              }}
            />
          </Card>
        ) : null}
      </SimpleGrid>

      <Card padding={0}>
        <div style={{ padding: '16px 16px 12px', borderBottom: '1px solid #D9E0E7' }}>
          <Title order={3}>Salary history</Title>
          <Text size="sm" c="dimmed" mt={4}>
            Most recent compensation changes first.
          </Text>
        </div>

        {historyQuery.isLoading ? (
          <Group justify="center" p="md">
            <Loader size="sm" />
          </Group>
        ) : (
          <Table.ScrollContainer minWidth={800}>
            <Table
              aria-label="Salary history"
              verticalSpacing="sm"
              horizontalSpacing="md"
            >
              <Table.Thead style={{ background: '#EEF2F6' }}>
                <Table.Tr>
                  <Table.Th>Effective date</Table.Th>
                  <Table.Th ta="right">Previous</Table.Th>
                  <Table.Th ta="right">New</Table.Th>
                  <Table.Th>Currency</Table.Th>
                  <Table.Th>Reason</Table.Th>
                  <Table.Th>Changed at</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {history.map((entry) => (
                  <Table.Tr key={entry.id}>
                    <Table.Td style={{ fontVariantNumeric: 'tabular-nums' }}>
                      {entry.effectiveDate}
                    </Table.Td>
                    <Table.Td ta="right" style={{ fontVariantNumeric: 'tabular-nums' }}>
                      {entry.previousSalary == null
                        ? '—'
                        : formatMoney(entry.previousSalary, entry.currency)}
                    </Table.Td>
                    <Table.Td ta="right" fw={500} style={{ fontVariantNumeric: 'tabular-nums' }}>
                      {formatMoney(entry.newSalary, entry.currency)}
                    </Table.Td>
                    <Table.Td>{entry.currency}</Table.Td>
                    <Table.Td>{entry.reason}</Table.Td>
                    <Table.Td c="dimmed" style={{ fontVariantNumeric: 'tabular-nums' }}>
                      {entry.changedAt.replace('T', ' ').replace(/\.\d{3}Z$/, ' UTC')}
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        )}
      </Card>

      <ChangeSalaryModal
        opened={salaryOpened}
        onClose={salaryModal.close}
        employee={employee}
        submitting={changeSalary.isPending}
        serverError={salaryServerError}
        onSubmit={async (values) => {
          setSalaryServerError(null);
          try {
            await changeSalary.mutateAsync(values);
            notifications.show({
              color: 'teal',
              message: 'Salary updated successfully',
            });
            salaryModal.close();
          } catch (error) {
            setSalaryServerError(
              error instanceof ApiError ? error.message : 'Request failed',
            );
          }
        }}
      />

      <Modal
        opened={deleteOpened}
        onClose={deleteModal.close}
        title={
          <div>
            <Text fw={600} size="lg">
              Delete employee?
            </Text>
            <Text size="sm" c="dimmed" fw={400}>
              This action cannot be undone.
            </Text>
          </div>
        }
        centered
        transitionProps={{ duration: 0 }}
      >
        <Text size="sm" mb="lg">
          Deleting <strong>{employee.fullName}</strong> removes the employee record and its salary
          history from salary administration.
        </Text>
        <Group justify="flex-end" gap="sm">
          <Button
            variant="default"
            leftSection={<X size={16} />}
            onClick={deleteModal.close}
            disabled={deleteEmployee.isPending}
          >
            Cancel
          </Button>
          <Button
            color="danger"
            leftSection={<Trash2 size={16} />}
            loading={deleteEmployee.isPending}
            onClick={async () => {
              try {
                await deleteEmployee.mutateAsync(employee.id);
                notifications.show({
                  color: 'teal',
                  message: 'Employee deleted',
                });
                navigate('/employees');
              } catch (error) {
                notifications.show({
                  color: 'red',
                  title: 'Could not delete employee',
                  message: error instanceof ApiError ? error.message : 'Request failed',
                });
              }
            }}
          >
            Delete employee
          </Button>
        </Group>
      </Modal>
    </Stack>
  );
}
