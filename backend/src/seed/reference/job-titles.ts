export interface JobTitleBand {
  title: string;
  department: string;
  /** Annual salary band in USD for a US-based employee. */
  usdMin: number;
  usdMax: number;
  /** Relative frequency in the generated workforce. */
  weight: number;
}

export const JOB_TITLES: readonly JobTitleBand[] = [
  {
    title: 'Software Engineer',
    department: 'Engineering',
    usdMin: 90_000,
    usdMax: 140_000,
    weight: 20,
  },
  {
    title: 'Senior Software Engineer',
    department: 'Engineering',
    usdMin: 130_000,
    usdMax: 190_000,
    weight: 12,
  },
  {
    title: 'Engineering Manager',
    department: 'Engineering',
    usdMin: 160_000,
    usdMax: 230_000,
    weight: 3,
  },
  {
    title: 'QA Engineer',
    department: 'Engineering',
    usdMin: 70_000,
    usdMax: 110_000,
    weight: 6,
  },
  {
    title: 'DevOps Engineer',
    department: 'Engineering',
    usdMin: 100_000,
    usdMax: 160_000,
    weight: 4,
  },
  {
    title: 'Data Analyst',
    department: 'Data',
    usdMin: 65_000,
    usdMax: 100_000,
    weight: 5,
  },
  {
    title: 'Data Scientist',
    department: 'Data',
    usdMin: 110_000,
    usdMax: 170_000,
    weight: 3,
  },
  {
    title: 'Product Manager',
    department: 'Product',
    usdMin: 120_000,
    usdMax: 180_000,
    weight: 4,
  },
  {
    title: 'Product Designer',
    department: 'Product',
    usdMin: 90_000,
    usdMax: 140_000,
    weight: 3,
  },
  {
    title: 'Account Executive',
    department: 'Sales',
    usdMin: 60_000,
    usdMax: 100_000,
    weight: 8,
  },
  {
    title: 'Sales Manager',
    department: 'Sales',
    usdMin: 100_000,
    usdMax: 160_000,
    weight: 2,
  },
  {
    title: 'Marketing Specialist',
    department: 'Marketing',
    usdMin: 55_000,
    usdMax: 85_000,
    weight: 4,
  },
  {
    title: 'HR Generalist',
    department: 'Human Resources',
    usdMin: 55_000,
    usdMax: 85_000,
    weight: 3,
  },
  {
    title: 'Recruiter',
    department: 'Human Resources',
    usdMin: 50_000,
    usdMax: 80_000,
    weight: 3,
  },
  {
    title: 'Financial Analyst',
    department: 'Finance',
    usdMin: 70_000,
    usdMax: 105_000,
    weight: 3,
  },
  {
    title: 'Accountant',
    department: 'Finance',
    usdMin: 55_000,
    usdMax: 85_000,
    weight: 3,
  },
  {
    title: 'Operations Manager',
    department: 'Operations',
    usdMin: 85_000,
    usdMax: 130_000,
    weight: 2,
  },
  {
    title: 'Support Specialist',
    department: 'Customer Support',
    usdMin: 40_000,
    usdMax: 60_000,
    weight: 12,
  },
];
