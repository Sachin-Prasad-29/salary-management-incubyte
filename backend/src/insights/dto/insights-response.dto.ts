export class InsightsSummaryDto {
  /** @example 10000 */
  headcount: number;

  /** @example 8 */
  countryCount: number;

  /**
   * Sum of all annual salaries converted to USD.
   * @example 812345678.9
   */
  totalPayrollUsd: number;

  /** @example 81234.57 */
  averageSalaryUsd: number;

  /** @example 72500 */
  medianSalaryUsd: number;

  /**
   * Date of the exchange-rate snapshot used for USD figures.
   * @example "2026-12-01"
   */
  exchangeRatesAsOf: string;
}

export class CountryInsightDto {
  /** @example "IN" */
  country: string;

  /** @example "India" */
  countryName: string;

  /** @example "INR" */
  currency: string;

  /** @example 1250 */
  headcount: number;

  /**
   * Minimum annual salary, in local currency.
   * @example 600000
   */
  minSalary: number;

  /**
   * Maximum annual salary, in local currency.
   * @example 6500000
   */
  maxSalary: number;

  /**
   * Average annual salary, in local currency.
   * @example 1850000
   */
  averageSalary: number;

  /**
   * Median annual salary, in local currency.
   * @example 1600000
   */
  medianSalary: number;

  /**
   * Average annual salary converted to USD, for cross-country comparison.
   * @example 22200
   */
  averageSalaryUsd: number;
}

export class JobTitleInsightDto {
  /** @example "Software Engineer" */
  jobTitle: string;

  /** @example 310 */
  headcount: number;

  /** @example 900000 */
  minSalary: number;

  /** @example 3200000 */
  maxSalary: number;

  /** @example 1800000 */
  averageSalary: number;

  /** @example 1750000 */
  medianSalary: number;
}

export class JobTitleInsightsDto {
  /** @example "IN" */
  country: string;

  /**
   * Currency of every amount in `items`.
   * @example "INR"
   */
  currency: string;

  items: JobTitleInsightDto[];
}

export class DepartmentInsightDto {
  /** @example "Engineering" */
  department: string;

  /** @example 3200 */
  headcount: number;

  /** @example 310000000 */
  totalPayrollUsd: number;

  /** @example 96875 */
  averageSalaryUsd: number;
}
