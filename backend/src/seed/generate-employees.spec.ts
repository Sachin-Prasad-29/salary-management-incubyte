import {
  COUNTRY_CODES,
  EXCHANGE_RATES,
  currencyForCountry,
} from '../config/reference-data';
import { EMPLOYMENT_TYPES } from '../employees/employment-type';
import {
  generateEmployees,
  type GeneratedData,
  type SeedEmployee,
  type SeedSalaryHistory,
} from './generate-employees';
import { COUNTRY_PROFILES } from './reference/country-profiles';
import { JOB_TITLES } from './reference/job-titles';

const REFERENCE_DATE = '2026-12-01';
const OPTIONS = { seed: 2026, count: 500, referenceDate: REFERENCE_DATE };
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function historyByEmployee(
  data: GeneratedData,
): Map<string, SeedSalaryHistory[]> {
  const grouped = new Map<string, SeedSalaryHistory[]>();
  for (const entry of data.salaryHistory) {
    grouped.set(entry.employeeId, [
      ...(grouped.get(entry.employeeId) ?? []),
      entry,
    ]);
  }
  return grouped;
}

function bandFor(employee: SeedEmployee): { min: number; max: number } {
  const job = JOB_TITLES.find(({ title }) => title === employee.jobTitle);
  const profile = COUNTRY_PROFILES.find(
    ({ code }) => code === employee.country,
  );
  if (!job || !profile) {
    throw new Error(`No band for ${employee.jobTitle} in ${employee.country}`);
  }
  const rate = EXCHANGE_RATES.toUsd[employee.currency];
  return {
    min: (job.usdMin * profile.salaryMultiplier) / rate,
    max: (job.usdMax * profile.salaryMultiplier) / rate,
  };
}

describe('seed reference data', () => {
  it('has a country profile for exactly the supported countries', () => {
    expect(COUNTRY_PROFILES.map(({ code }) => code).sort()).toEqual(
      [...COUNTRY_CODES].sort(),
    );
  });

  it('gives every country a positive weight, multiplier and name lists', () => {
    for (const profile of COUNTRY_PROFILES) {
      expect(profile.weight).toBeGreaterThan(0);
      expect(profile.salaryMultiplier).toBeGreaterThan(0);
      expect(profile.firstNames.length).toBeGreaterThan(5);
      expect(profile.lastNames.length).toBeGreaterThan(5);
    }
  });

  it('has unique job titles with a department, positive weight and a valid USD band', () => {
    const titles = JOB_TITLES.map(({ title }) => title);

    expect(new Set(titles).size).toBe(titles.length);
    for (const job of JOB_TITLES) {
      expect(job.department).not.toBe('');
      expect(job.weight).toBeGreaterThan(0);
      expect(job.usdMin).toBeGreaterThan(0);
      expect(job.usdMax).toBeGreaterThan(job.usdMin);
    }
  });

  it('spans several departments', () => {
    const departments = new Set(JOB_TITLES.map(({ department }) => department));

    expect(departments.size).toBeGreaterThanOrEqual(5);
  });
});

describe('generateEmployees', () => {
  let data: GeneratedData;

  beforeAll(() => {
    data = generateEmployees(OPTIONS);
  });

  describe('employees', () => {
    it('generates the requested number of employees', () => {
      expect(data.employees).toHaveLength(OPTIONS.count);
      expect(generateEmployees({ ...OPTIONS, count: 0 })).toEqual({
        employees: [],
        salaryHistory: [],
      });
    });

    it('assigns sequential, zero-padded employee codes', () => {
      expect(data.employees[0].employeeCode).toBe('EMP-00001');
      expect(data.employees[499].employeeCode).toBe('EMP-00500');
    });

    it('gives every employee a unique UUID, code and email', () => {
      const unique = (key: keyof SeedEmployee) =>
        new Set(data.employees.map((employee) => employee[key])).size;

      expect(unique('id')).toBe(OPTIONS.count);
      expect(unique('employeeCode')).toBe(OPTIONS.count);
      expect(unique('email')).toBe(OPTIONS.count);
    });

    it('builds lowercase acme.com emails from the name', () => {
      for (const employee of data.employees) {
        expect(employee.email).toMatch(/^[a-z]+\.[a-z]+\d*@acme\.com$/);
        const [first] = employee.fullName.toLowerCase().split(' ');
        expect(employee.email.startsWith(`${first}.`)).toBe(true);
      }
    });

    it('uses the country’s currency for every employee', () => {
      for (const employee of data.employees) {
        expect(COUNTRY_CODES).toContain(employee.country);
        expect(employee.currency).toBe(currencyForCountry(employee.country));
      }
    });

    it('draws names from the employee’s country profile', () => {
      for (const employee of data.employees) {
        const profile = COUNTRY_PROFILES.find(
          ({ code }) => code === employee.country,
        );
        const [first, last] = employee.fullName.split(' ');
        expect(profile?.firstNames).toContain(first);
        expect(profile?.lastNames).toContain(last);
      }
    });

    it('pairs each job title with its department', () => {
      for (const employee of data.employees) {
        const job = JOB_TITLES.find(({ title }) => title === employee.jobTitle);
        expect(job?.department).toBe(employee.department);
      }
    });

    it('uses only supported employment types', () => {
      for (const employee of data.employees) {
        expect(EMPLOYMENT_TYPES).toContain(employee.employmentType);
      }
    });

    it('spreads employees across every country and most job titles', () => {
      const countries = new Set(data.employees.map(({ country }) => country));
      const titles = new Set(data.employees.map(({ jobTitle }) => jobTitle));

      expect(countries.size).toBe(COUNTRY_CODES.length);
      expect(titles.size).toBeGreaterThan(JOB_TITLES.length / 2);
    });

    it('hires everyone within the last 10 years, on or before the reference date', () => {
      for (const { hireDate } of data.employees) {
        expect(hireDate).toMatch(ISO_DATE);
        expect(hireDate >= '2016-12-01').toBe(true);
        expect(hireDate <= REFERENCE_DATE).toBe(true);
      }
    });

    it('sets salary within the job title’s USD band × country multiplier, in local currency, rounded to 100', () => {
      for (const employee of data.employees) {
        const { min, max } = bandFor(employee);

        expect(employee.salary % 100).toBe(0);
        expect(employee.salary).toBeGreaterThanOrEqual(min - 50);
        expect(employee.salary).toBeLessThanOrEqual(max + 50);
      }
    });
  });

  describe('salary history', () => {
    let history: Map<string, SeedSalaryHistory[]>;

    beforeAll(() => {
      history = historyByEmployee(data);
    });

    it('only references generated employees', () => {
      const ids = new Set(data.employees.map(({ id }) => id));

      for (const entry of data.salaryHistory) {
        expect(ids.has(entry.employeeId)).toBe(true);
      }
    });

    it('starts every employee with an "Initial salary" entry at the hire date', () => {
      for (const employee of data.employees) {
        const [initial] = history.get(employee.id) ?? [];

        expect(initial).toMatchObject({
          previousSalary: null,
          effectiveDate: employee.hireDate,
          reason: 'Initial salary',
        });
      }
    });

    it('chains entries in date order: each previous salary equals the prior new salary, and each change is a raise', () => {
      for (const entries of history.values()) {
        for (let index = 1; index < entries.length; index++) {
          const prior = entries[index - 1];
          const entry = entries[index];

          expect(entry.effectiveDate > prior.effectiveDate).toBe(true);
          expect(entry.previousSalary).toBe(prior.newSalary);
          expect(entry.newSalary).toBeGreaterThan(entry.previousSalary ?? 0);
          expect(entry.reason).not.toBe('Initial salary');
        }
      }
    });

    it('ends on the employee’s current salary, in their currency', () => {
      for (const employee of data.employees) {
        const entries = history.get(employee.id) ?? [];

        expect(entries.at(-1)?.newSalary).toBe(employee.salary);
        for (const entry of entries) {
          expect(entry.currency).toBe(employee.currency);
        }
      }
    });

    it('keeps every entry dated on or before the reference date, with at most 3 raises', () => {
      for (const entries of history.values()) {
        expect(entries.length).toBeLessThanOrEqual(4);
        for (const entry of entries) {
          expect(entry.effectiveDate).toMatch(ISO_DATE);
          expect(entry.effectiveDate <= REFERENCE_DATE).toBe(true);
        }
      }
    });

    it('gives some employees raises (not just initial entries)', () => {
      expect(data.salaryHistory.length).toBeGreaterThan(data.employees.length);
    });
  });

  describe('determinism', () => {
    it('returns identical output for the same options', () => {
      expect(generateEmployees(OPTIONS)).toEqual(data);
    });

    it('returns different output for a different seed', () => {
      const other = generateEmployees({ ...OPTIONS, seed: 7 });

      expect(other.employees.map(({ fullName }) => fullName)).not.toEqual(
        data.employees.map(({ fullName }) => fullName),
      );
    });
  });
});
