import {
  Card,
  Group,
  Loader,
  Select,
  SimpleGrid,
  Stack,
  Table,
  Text,
  Title,
} from '@mantine/core';
import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatMoney } from '../../lib/formatMoney';
import { useMetaFilters } from '../employees/hooks/useMetaFilters';
import {
  useInsightsByCountry,
  useInsightsByDepartment,
  useInsightsByJobTitle,
  useInsightsSummary,
} from './hooks/useInsights';

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <Card padding="md">
      <Text size="xs" fw={500} c="dimmed">
        {label}
      </Text>
      <Text mt={8} size="xl" fw={600} style={{ fontVariantNumeric: 'tabular-nums' }}>
        {value}
      </Text>
    </Card>
  );
}

export function InsightsPage() {
  const filters = useMetaFilters();
  const [jobTitleCountry, setJobTitleCountry] = useState<string | null>(null);

  const summary = useInsightsSummary();
  const byCountry = useInsightsByCountry();
  const byJobTitle = useInsightsByJobTitle(jobTitleCountry);
  const byDepartment = useInsightsByDepartment();

  useEffect(() => {
    if (!jobTitleCountry && filters.data?.countries[0]) {
      setJobTitleCountry(filters.data.countries[0].code);
    }
  }, [filters.data, jobTitleCountry]);

  const countryRows = byCountry.data ?? [];
  const jobTitleRows = byJobTitle.data?.items ?? [];
  const jobTitleCurrency = byJobTitle.data?.currency ?? 'USD';
  const departmentRows = byDepartment.data ?? [];

  return (
    <Stack gap="lg">
      <div>
        <Text size="sm" c="dimmed">
          Salary administration
        </Text>
        <Title order={2} mt={4}>
          Insights
        </Title>
        <Text size="sm" c="dimmed" mt={8}>
          A current view of workforce compensation across ACME.
        </Text>
      </div>

      {summary.isLoading ? (
        <Group justify="center" py="md">
          <Loader />
        </Group>
      ) : summary.data ? (
        <Stack gap="xs" aria-label="Org summary">
          <SimpleGrid cols={{ base: 1, sm: 2, xl: 5 }} spacing="md">
            <SummaryCard
              label="Headcount"
              value={summary.data.headcount.toLocaleString('en-US')}
            />
            <SummaryCard label="Countries" value={String(summary.data.countryCount)} />
            <SummaryCard
              label="Total payroll (USD)"
              value={formatMoney(summary.data.totalPayrollUsd, 'USD')}
            />
            <SummaryCard
              label="Average salary (USD)"
              value={formatMoney(summary.data.averageSalaryUsd, 'USD')}
            />
            <SummaryCard
              label="Median salary (USD)"
              value={formatMoney(summary.data.medianSalaryUsd, 'USD')}
            />
          </SimpleGrid>
          <Text size="xs" c="dimmed">
            Exchange rates as of {summary.data.exchangeRatesAsOf}
          </Text>
        </Stack>
      ) : (
        <Text c="red" size="sm">
          Could not load org summary.
        </Text>
      )}

      <SimpleGrid cols={{ base: 1, xl: 5 }} spacing="lg">
        <Card padding={0} style={{ gridColumn: 'span 3' }}>
          <div style={{ padding: '16px 16px 12px', borderBottom: '1px solid #D9E0E7' }}>
            <Title order={3}>Pay by country</Title>
            <Text size="sm" c="dimmed" mt={4}>
              Annual base salary in local payroll currency.
            </Text>
          </div>
          {byCountry.isLoading ? (
            <Group justify="center" p="md">
              <Loader size="sm" />
            </Group>
          ) : (
            <Table.ScrollContainer minWidth={720}>
              <Table
                aria-label="Pay by country"
                verticalSpacing="sm"
                horizontalSpacing="md"
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                <Table.Thead style={{ background: '#EEF2F6' }}>
                  <Table.Tr>
                    <Table.Th>Country</Table.Th>
                    <Table.Th>Currency</Table.Th>
                    <Table.Th ta="right">Headcount</Table.Th>
                    <Table.Th ta="right">Min</Table.Th>
                    <Table.Th ta="right">Max</Table.Th>
                    <Table.Th ta="right">Average</Table.Th>
                    <Table.Th ta="right">Median</Table.Th>
                    <Table.Th ta="right">Avg (USD)</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {countryRows.map((row) => (
                    <Table.Tr key={row.country}>
                      <Table.Td fw={500}>{row.countryName}</Table.Td>
                      <Table.Td c="dimmed">{row.currency}</Table.Td>
                      <Table.Td ta="right">{row.headcount}</Table.Td>
                      <Table.Td ta="right">{formatMoney(row.minSalary, row.currency)}</Table.Td>
                      <Table.Td ta="right">{formatMoney(row.maxSalary, row.currency)}</Table.Td>
                      <Table.Td ta="right">
                        {formatMoney(row.averageSalary, row.currency)}
                      </Table.Td>
                      <Table.Td ta="right">
                        {formatMoney(row.medianSalary, row.currency)}
                      </Table.Td>
                      <Table.Td ta="right" fw={500}>
                        {formatMoney(row.averageSalaryUsd, 'USD')}
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Table.ScrollContainer>
          )}
        </Card>

        <Card style={{ gridColumn: 'span 2' }}>
          <Title order={3}>Average salary by country</Title>
          <Text size="sm" c="dimmed" mt={4}>
            USD equivalent
          </Text>
          <div style={{ width: '100%', height: 256, marginTop: 16, minWidth: 280 }}>
            <ResponsiveContainer width="100%" height="100%" minWidth={280} minHeight={200}>
              <BarChart data={countryRows}>
                <CartesianGrid stroke="#D9E0E7" vertical={false} />
                <XAxis dataKey="country" tickLine={false} axisLine={false} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value: number) => `$${Math.round(value / 1000)}k`}
                />
                <Tooltip
                  formatter={(value) => formatMoney(Number(value), 'USD')}
                  labelFormatter={(label) => String(label)}
                />
                <Bar dataKey="averageSalaryUsd" fill="#1F3A5F" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </SimpleGrid>

      <SimpleGrid cols={{ base: 1, xl: 5 }} spacing="lg">
        <Card padding={0} style={{ gridColumn: 'span 3' }}>
          <Group
            justify="space-between"
            align="flex-end"
            px="md"
            py="sm"
            style={{ borderBottom: '1px solid #D9E0E7' }}
            wrap="wrap"
          >
            <div>
              <Title order={3}>Pay by job title</Title>
              <Text size="sm" c="dimmed" mt={4}>
                Compare local-market salary ranges.
              </Text>
            </div>
            <Select
              label="Country"
              withAsterisk
              data={(filters.data?.countries ?? []).map((c) => ({
                value: c.code,
                label: c.name,
              }))}
              value={jobTitleCountry}
              onChange={setJobTitleCountry}
              w={200}
            />
          </Group>

          {byJobTitle.isLoading || !jobTitleCountry ? (
            <Group justify="center" p="md">
              <Loader size="sm" />
            </Group>
          ) : (
            <Table.ScrollContainer minWidth={640}>
              <Table
                aria-label="Pay by job title"
                verticalSpacing="sm"
                horizontalSpacing="md"
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                <Table.Thead style={{ background: '#EEF2F6' }}>
                  <Table.Tr>
                    <Table.Th>Job title</Table.Th>
                    <Table.Th ta="right">Headcount</Table.Th>
                    <Table.Th ta="right">Min</Table.Th>
                    <Table.Th ta="right">Max</Table.Th>
                    <Table.Th ta="right">Average</Table.Th>
                    <Table.Th ta="right">Median</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {jobTitleRows.map((row) => (
                    <Table.Tr key={row.jobTitle}>
                      <Table.Td fw={500}>{row.jobTitle}</Table.Td>
                      <Table.Td ta="right">{row.headcount}</Table.Td>
                      <Table.Td ta="right">
                        {formatMoney(row.minSalary, jobTitleCurrency)}
                      </Table.Td>
                      <Table.Td ta="right">
                        {formatMoney(row.maxSalary, jobTitleCurrency)}
                      </Table.Td>
                      <Table.Td ta="right">
                        {formatMoney(row.averageSalary, jobTitleCurrency)}
                      </Table.Td>
                      <Table.Td ta="right">
                        {formatMoney(row.medianSalary, jobTitleCurrency)}
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Table.ScrollContainer>
          )}
        </Card>

        <Card style={{ gridColumn: 'span 2' }}>
          <Title order={3}>Departments</Title>
          <Text size="sm" c="dimmed" mt={4}>
            Average annual salary in USD
          </Text>
          <div style={{ width: '100%', height: 256, marginTop: 16, minWidth: 280 }}>
            <ResponsiveContainer width="100%" height="100%" minWidth={280} minHeight={200}>
              <BarChart data={departmentRows} layout="vertical" margin={{ left: 24 }}>
                <CartesianGrid stroke="#D9E0E7" horizontal={false} />
                <XAxis
                  type="number"
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value: number) => `$${Math.round(value / 1000)}k`}
                />
                <YAxis
                  type="category"
                  dataKey="department"
                  width={100}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  formatter={(value) => formatMoney(Number(value), 'USD')}
                  labelFormatter={(label) => String(label)}
                />
                <Bar dataKey="averageSalaryUsd" fill="#0F766E" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </SimpleGrid>
    </Stack>
  );
}
