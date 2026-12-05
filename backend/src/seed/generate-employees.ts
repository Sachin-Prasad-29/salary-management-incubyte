import {
  EXCHANGE_RATES,
  currencyForCountry,
  type ExchangeRates,
} from '../config/reference-data';
import type { EmploymentType } from '../employees/employment-type';
import { createRandom, type Random } from './random';
import {
  COUNTRY_PROFILES,
  type CountryProfile,
} from './reference/country-profiles';
import { JOB_TITLES } from './reference/job-titles';

export interface GenerateOptions {
  seed: number;
  count: number;
  /** Plays the role of "today", so output never depends on the wall clock. */
  referenceDate: string;
  rates?: ExchangeRates;
}

export interface SeedEmployee {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  jobTitle: string;
  department: string;
  country: string;
  currency: string;
  employmentType: EmploymentType;
  hireDate: string;
  salary: number;
}

export interface SeedSalaryHistory {
  employeeId: string;
  previousSalary: number | null;
  newSalary: number;
  currency: string;
  effectiveDate: string;
  reason: string;
}

export interface GeneratedData {
  employees: SeedEmployee[];
  salaryHistory: SeedSalaryHistory[];
}

const MIN_TENURE_DAYS = 30;
const MAX_TENURE_DAYS = 3_650;
const MAX_RAISES = 3;
const MIN_RAISE = 0.03;
const MAX_RAISE = 0.12;
const SALARY_STEP = 100;

const EMPLOYMENT_TYPE_WEIGHTS: readonly {
  value: EmploymentType;
  weight: number;
}[] = [
  { value: 'FULL_TIME', weight: 85 },
  { value: 'CONTRACT', weight: 10 },
  { value: 'PART_TIME', weight: 5 },
];

const RAISE_REASONS = [
  { value: 'Annual appraisal', weight: 7 },
  { value: 'Promotion', weight: 2 },
  { value: 'Market adjustment', weight: 1 },
];

export function generateEmployees({
  seed,
  count,
  referenceDate,
  rates = EXCHANGE_RATES,
}: GenerateOptions): GeneratedData {
  const random = createRandom(seed);
  const emailCounts = new Map<string, number>();
  const employees: SeedEmployee[] = [];
  const salaryHistory: SeedSalaryHistory[] = [];

  for (let index = 1; index <= count; index++) {
    const profile = random.weightedPick(COUNTRY_PROFILES);
    const job = random.weightedPick(JOB_TITLES);
    const firstName = random.pick(profile.firstNames);
    const lastName = random.pick(profile.lastNames);
    const currency = currencyForCountry(profile.code);
    const hireDate = addDays(
      referenceDate,
      -random.int(MIN_TENURE_DAYS, MAX_TENURE_DAYS),
    );

    const employee: SeedEmployee = {
      id: random.uuid(),
      employeeCode: `EMP-${String(index).padStart(5, '0')}`,
      fullName: `${firstName} ${lastName}`,
      email: uniqueEmail(firstName, lastName, emailCounts),
      jobTitle: job.title,
      department: job.department,
      country: profile.code,
      currency,
      employmentType: random.weightedPick(EMPLOYMENT_TYPE_WEIGHTS).value,
      hireDate,
      salary: localSalary(
        random,
        job.usdMin,
        job.usdMax,
        profile,
        rates.toUsd[currency],
      ),
    };

    employees.push(employee);
    salaryHistory.push(...historyFor(random, employee, referenceDate));
  }

  return { employees, salaryHistory };
}

function localSalary(
  random: Random,
  usdMin: number,
  usdMax: number,
  profile: CountryProfile,
  usdRate: number,
): number {
  const usd = usdMin + random.next() * (usdMax - usdMin);
  return roundToStep((usd * profile.salaryMultiplier) / usdRate);
}

/**
 * Raises fall on the most recent hire anniversaries. Salaries are derived
 * backwards from the current one, so the chain always ends on it.
 */
function historyFor(
  random: Random,
  employee: SeedEmployee,
  referenceDate: string,
): SeedSalaryHistory[] {
  const anniversaries = anniversariesUntil(employee.hireDate, referenceDate);
  const raiseCount = random.int(0, Math.min(anniversaries.length, MAX_RAISES));
  const raiseDates = anniversaries.slice(anniversaries.length - raiseCount);

  const salaries = [employee.salary];
  for (let raise = 0; raise < raiseCount; raise++) {
    const factor = 1 + MIN_RAISE + random.next() * (MAX_RAISE - MIN_RAISE);
    salaries.unshift(roundToStep(salaries[0] / factor));
  }

  const entry = (
    previousSalary: number | null,
    newSalary: number,
    effectiveDate: string,
    reason: string,
  ): SeedSalaryHistory => ({
    employeeId: employee.id,
    previousSalary,
    newSalary,
    currency: employee.currency,
    effectiveDate,
    reason,
  });

  return [
    entry(null, salaries[0], employee.hireDate, 'Initial salary'),
    ...raiseDates.map((date, index) =>
      entry(
        salaries[index],
        salaries[index + 1],
        date,
        random.weightedPick(RAISE_REASONS).value,
      ),
    ),
  ];
}

function uniqueEmail(
  firstName: string,
  lastName: string,
  counts: Map<string, number>,
): string {
  const local = `${firstName}.${lastName}`.toLowerCase();
  const seen = (counts.get(local) ?? 0) + 1;
  counts.set(local, seen);
  return `${local}${seen > 1 ? seen : ''}@acme.com`;
}

function roundToStep(amount: number): number {
  return Math.round(amount / SALARY_STEP) * SALARY_STEP;
}

function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function anniversariesUntil(hireDate: string, until: string): string[] {
  const hire = new Date(`${hireDate}T00:00:00Z`);
  const dates: string[] = [];
  for (let year = 1; ; year++) {
    const anniversary = new Date(hire);
    anniversary.setUTCFullYear(hire.getUTCFullYear() + year);
    const iso = anniversary.toISOString().slice(0, 10);
    if (iso > until) {
      return dates;
    }
    dates.push(iso);
  }
}
