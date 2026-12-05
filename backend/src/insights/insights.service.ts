import { Inject, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import {
  COUNTRIES,
  currencyForCountry,
  type ExchangeRates,
} from '../config/reference-data';
import {
  CountryInsightDto,
  DepartmentInsightDto,
  InsightsSummaryDto,
  JobTitleInsightsDto,
} from './dto/insights-response.dto';
import { EXCHANGE_RATES_TOKEN } from './exchange-rates.token';
import { ratesValuesClause, toNumber } from './usd-conversion';

type Numeric = string | null;

interface SummaryRow {
  headcount: number;
  country_count: number;
  total_payroll_usd: Numeric;
  average_salary_usd: Numeric;
  median_salary_usd: Numeric;
}

interface SalaryStatsRow {
  headcount: number;
  min_salary: Numeric;
  max_salary: Numeric;
  average_salary: Numeric;
  median_salary: Numeric;
}

interface CountryRow extends SalaryStatsRow {
  country: string;
  currency: string;
  average_salary_usd: Numeric;
}

interface JobTitleRow extends SalaryStatsRow {
  job_title: string;
}

interface DepartmentRow {
  department: string;
  headcount: number;
  total_payroll_usd: Numeric;
  average_salary_usd: Numeric;
}

const SALARY_STATS_SQL = `
  count(*)::int AS headcount,
  MIN(salary) AS min_salary,
  MAX(salary) AS max_salary,
  ROUND(AVG(salary), 2) AS average_salary,
  ROUND((PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY salary))::numeric, 2) AS median_salary`;

@Injectable()
export class InsightsService {
  constructor(
    private readonly dataSource: DataSource,
    @Inject(EXCHANGE_RATES_TOKEN) private readonly rates: ExchangeRates,
  ) {}

  async summary(): Promise<InsightsSummaryDto> {
    const [row] = await this.queryWithUsd<SummaryRow>(`
      SELECT
        count(*)::int AS headcount,
        count(DISTINCT country)::int AS country_count,
        ROUND(SUM(salary_usd), 2) AS total_payroll_usd,
        ROUND(AVG(salary_usd), 2) AS average_salary_usd,
        ROUND((PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY salary_usd))::numeric, 2) AS median_salary_usd
      FROM employee_usd`);

    return {
      headcount: row.headcount,
      countryCount: row.country_count,
      totalPayrollUsd: toNumber(row.total_payroll_usd),
      averageSalaryUsd: toNumber(row.average_salary_usd),
      medianSalaryUsd: toNumber(row.median_salary_usd),
      exchangeRatesAsOf: this.rates.asOf,
    };
  }

  async byCountry(): Promise<CountryInsightDto[]> {
    const rows = await this.queryWithUsd<CountryRow>(`
      SELECT
        country,
        currency,
        ${SALARY_STATS_SQL},
        ROUND(AVG(salary_usd), 2) AS average_salary_usd
      FROM employee_usd
      GROUP BY country, currency
      ORDER BY country`);

    return rows.map((row) => ({
      country: row.country,
      countryName: countryName(row.country),
      currency: row.currency,
      ...salaryStats(row),
      averageSalaryUsd: toNumber(row.average_salary_usd),
    }));
  }

  async byJobTitle(country: string): Promise<JobTitleInsightsDto> {
    const rows: JobTitleRow[] = await this.dataSource.query(
      `
      SELECT job_title, ${SALARY_STATS_SQL}
      FROM employees
      WHERE country = $1
      GROUP BY job_title
      ORDER BY job_title`,
      [country],
    );

    return {
      country,
      currency: currencyForCountry(country),
      items: rows.map((row) => ({
        jobTitle: row.job_title,
        ...salaryStats(row),
      })),
    };
  }

  async byDepartment(): Promise<DepartmentInsightDto[]> {
    const rows = await this.queryWithUsd<DepartmentRow>(`
      SELECT
        department,
        count(*)::int AS headcount,
        ROUND(SUM(salary_usd), 2) AS total_payroll_usd,
        ROUND(AVG(salary_usd), 2) AS average_salary_usd
      FROM employee_usd
      GROUP BY department
      ORDER BY department`);

    return rows.map((row) => ({
      department: row.department,
      headcount: row.headcount,
      totalPayrollUsd: toNumber(row.total_payroll_usd),
      averageSalaryUsd: toNumber(row.average_salary_usd),
    }));
  }

  /** Runs `select` with an `employee_usd` CTE: every employee plus `salary_usd`. */
  private queryWithUsd<Row>(select: string): Promise<Row[]> {
    const rates = ratesValuesClause(this.rates.toUsd);
    return this.dataSource.query(
      `
      WITH rates(currency, rate_to_usd) AS (${rates.sql}),
      employee_usd AS (
        SELECT e.*, e.salary * r.rate_to_usd AS salary_usd
        FROM employees e
        JOIN rates r ON r.currency = e.currency::text
      )
      ${select}`,
      rates.parameters,
    );
  }
}

function salaryStats(row: SalaryStatsRow) {
  return {
    headcount: row.headcount,
    minSalary: toNumber(row.min_salary),
    maxSalary: toNumber(row.max_salary),
    averageSalary: toNumber(row.average_salary),
    medianSalary: toNumber(row.median_salary),
  };
}

function countryName(code: string): string {
  return COUNTRIES.find((country) => country.code === code)?.name ?? code;
}
