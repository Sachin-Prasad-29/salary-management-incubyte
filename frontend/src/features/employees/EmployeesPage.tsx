import {
  Button,
  Card,
  Group,
  Loader,
  Modal,
  Pagination,
  Select,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { useDebouncedValue, useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { ArrowUpDown, CalendarDays, FilterX, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiError } from '../../api/client';
import type { CreateEmployeeInput } from '../../api/types';
import { formatMoney } from '../../lib/formatMoney';
import { EmployeeForm } from './EmployeeForm';
import { useCreateEmployee } from './hooks/useCreateEmployee';
import { useEmployees } from './hooks/useEmployees';
import { useMetaFilters } from './hooks/useMetaFilters';

const PAGE_SIZE = 20;

export function EmployeesPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebouncedValue(search, 300);
  const [country, setCountry] = useState<string | null>(null);
  const [department, setDepartment] = useState<string | null>(null);
  const [jobTitle, setJobTitle] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'fullName' | 'hireDate' | 'salary' | 'employeeCode'>(
    'fullName',
  );
  const [addOpened, { open: openAdd, close: closeAdd }] = useDisclosure(false);

  const filters = useMetaFilters();
  const createEmployee = useCreateEmployee();

  const listParams = {
    page,
    limit: PAGE_SIZE,
    search: debouncedSearch.trim() || undefined,
    country: country || undefined,
    department: department || undefined,
    jobTitle: jobTitle || undefined,
    sortBy,
    sortOrder: 'asc' as const,
  };

  const employees = useEmployees(listParams);

  const meta = employees.data?.meta;
  const rows = employees.data?.data ?? [];
  const from = meta ? (meta.page - 1) * meta.limit + 1 : 0;
  const to = meta ? Math.min(meta.page * meta.limit, meta.total) : 0;

  function clearFilters() {
    setSearch('');
    setCountry(null);
    setDepartment(null);
    setJobTitle(null);
    setSortBy('fullName');
    setPage(1);
  }

  function onCountryChange(value: string | null) {
    setCountry(value);
    setPage(1);
    if (!value && sortBy === 'salary') {
      setSortBy('fullName');
    }
  }

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="flex-start">
        <div>
          <Text size="sm" c="dimmed">
            Directory & compensation records
          </Text>
          <Title order={2} mt={4}>
            Employees
          </Title>
        </div>
        <Button leftSection={<UserPlus size={16} />} onClick={openAdd}>
          Add employee
        </Button>
      </Group>

      <Card padding="md">
        <Group grow align="flex-end" preventGrowOverflow={false} wrap="wrap">
          <TextInput
            label="Search employees"
            placeholder="Name, email, or employee code"
            value={search}
            onChange={(event) => {
              setSearch(event.currentTarget.value);
              setPage(1);
            }}
            style={{ flex: '2 1 220px' }}
          />
          <Select
            label="Country"
            placeholder="All countries"
            clearable
            searchable
            data={(filters.data?.countries ?? []).map((c) => ({
              value: c.code,
              label: c.name,
            }))}
            value={country}
            onChange={onCountryChange}
            style={{ flex: '1 1 160px' }}
          />
          <Select
            label="Department"
            placeholder="All departments"
            clearable
            searchable
            data={(filters.data?.departments ?? []).map((name) => ({
              value: name,
              label: name,
            }))}
            value={department}
            onChange={(value) => {
              setDepartment(value);
              setPage(1);
            }}
            style={{ flex: '1 1 160px' }}
          />
          <Select
            label="Job title"
            placeholder="All job titles"
            clearable
            searchable
            data={(filters.data?.jobTitles ?? []).map((name) => ({
              value: name,
              label: name,
            }))}
            value={jobTitle}
            onChange={(value) => {
              setJobTitle(value);
              setPage(1);
            }}
            style={{ flex: '1 1 160px' }}
          />
        </Group>

        <Group justify="space-between" mt="md" pt="md" style={{ borderTop: '1px solid #D9E0E7' }}>
          <Group gap="sm">
            <Button
              variant="default"
              leftSection={<CalendarDays size={16} />}
              onClick={() => {
                setSortBy('hireDate');
                setPage(1);
              }}
            >
              Sort: Hire date
            </Button>
            <Button
              variant="default"
              leftSection={<ArrowUpDown size={16} />}
              disabled={!country}
              onClick={() => {
                setSortBy('salary');
                setPage(1);
              }}
            >
              Sort by salary
            </Button>
            <Text size="xs" c="dimmed">
              Select a country to sort salaries.
            </Text>
          </Group>
          <Button variant="subtle" leftSection={<FilterX size={16} />} onClick={clearFilters}>
            Clear filters
          </Button>
        </Group>
      </Card>

      <Card padding={0}>
        <Group justify="space-between" px="md" py="sm" style={{ borderBottom: '1px solid #D9E0E7' }}>
          <Text size="sm" fw={500}>
            {meta ? (
              <>
                {meta.total.toLocaleString()} employees{' '}
                <Text span fw={400} c="dimmed">
                  · {from}–{to} shown
                </Text>
              </>
            ) : (
              'Employees'
            )}
          </Text>
          {employees.isFetching ? <Loader size="sm" /> : null}
        </Group>

        {employees.isError ? (
          <Text c="red" p="md">
            {employees.error instanceof Error ? employees.error.message : 'Failed to load employees'}
          </Text>
        ) : (
          <Table.ScrollContainer minWidth={1100}>
            <Table
              aria-label="Employees"
              highlightOnHover
              verticalSpacing="md"
              horizontalSpacing="md"
            >
              <Table.Thead style={{ background: '#EEF2F6' }}>
                <Table.Tr>
                  <Table.Th>Code</Table.Th>
                  <Table.Th>Name</Table.Th>
                  <Table.Th>Email</Table.Th>
                  <Table.Th>Job title</Table.Th>
                  <Table.Th>Department</Table.Th>
                  <Table.Th>Country</Table.Th>
                  <Table.Th ta="right">Salary</Table.Th>
                  <Table.Th>Hire date</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {rows.map((employee) => (
                  <Table.Tr key={employee.id}>
                    <Table.Td>
                      <Text ff="monospace" size="xs" c="dimmed">
                        {employee.employeeCode}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Text component={Link} to={`/employees/${employee.id}`} fw={500} c="inherit">
                        {employee.fullName}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Text c="dimmed">{employee.email}</Text>
                    </Table.Td>
                    <Table.Td>{employee.jobTitle}</Table.Td>
                    <Table.Td>{employee.department}</Table.Td>
                    <Table.Td>{employee.country}</Table.Td>
                    <Table.Td ta="right">
                      <Text fw={500} style={{ fontVariantNumeric: 'tabular-nums' }}>
                        {formatMoney(employee.salary, employee.currency)}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Text c="dimmed" style={{ fontVariantNumeric: 'tabular-nums' }}>
                        {employee.hireDate}
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        )}

        {meta && meta.totalPages > 1 ? (
          <Group justify="space-between" p="md" style={{ borderTop: '1px solid #D9E0E7' }}>
            <Text size="sm" c="dimmed">
              Showing {from}–{to} of {meta.total.toLocaleString()}
            </Text>
            <Pagination
              total={meta.totalPages}
              value={page}
              onChange={setPage}
              siblings={1}
              boundaries={1}
            />
          </Group>
        ) : null}
      </Card>

      <Modal
        opened={addOpened}
        onClose={closeAdd}
        title={
          <div>
            <Text fw={600} size="lg">
              Add employee
            </Text>
            <Text size="sm" c="dimmed" fw={400}>
              Create an employee and their starting salary record.
            </Text>
          </div>
        }
        size="lg"
        centered
        transitionProps={{ duration: 0 }}
      >
        <EmployeeForm
          mode="create"
          countries={filters.data?.countries ?? []}
          departments={filters.data?.departments ?? []}
          jobTitles={filters.data?.jobTitles ?? []}
          employmentTypes={filters.data?.employmentTypes ?? []}
          submitting={createEmployee.isPending}
          onCancel={closeAdd}
          onSubmit={async (values) => {
            try {
              await createEmployee.mutateAsync(values as CreateEmployeeInput);
              notifications.show({
                color: 'teal',
                title: 'Success',
                message: 'Employee added successfully',
              });
              closeAdd();
            } catch (error) {
              notifications.show({
                color: 'red',
                title: 'Could not add employee',
                message: error instanceof ApiError ? error.message : 'Request failed',
              });
            }
          }}
        />
      </Modal>
    </Stack>
  );
}
