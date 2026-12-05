export const employeeFixture = {
  id: '11111111-1111-1111-1111-111111111111',
  employeeCode: 'EMP-00001',
  fullName: 'Priya Sharma',
  email: 'priya.sharma@acme.com',
  jobTitle: 'Software Engineer',
  department: 'Engineering',
  country: 'IN',
  currency: 'INR',
  employmentType: 'FULL_TIME',
  hireDate: '2021-04-12',
  salary: 1850000,
  createdAt: '2021-04-12T00:00:00.000Z',
  updatedAt: '2021-04-12T00:00:00.000Z',
};

export const employeeFixtureUs = {
  id: '22222222-2222-2222-2222-222222222222',
  employeeCode: 'EMP-00002',
  fullName: 'Alex Johnson',
  email: 'alex.johnson@acme.com',
  jobTitle: 'Product Manager',
  department: 'Product',
  country: 'US',
  currency: 'USD',
  employmentType: 'FULL_TIME',
  hireDate: '2020-01-15',
  salary: 140000,
  createdAt: '2020-01-15T00:00:00.000Z',
  updatedAt: '2020-01-15T00:00:00.000Z',
};

export const employeesListFixture = {
  data: [employeeFixture, employeeFixtureUs],
  meta: { page: 1, limit: 20, total: 40, totalPages: 2 },
};

export const insightsSummaryFixture = {
  headcount: 10000,
  countryCount: 8,
  totalPayrollUsd: 500000000,
  averageSalaryUsd: 50000,
  medianSalaryUsd: 45000,
  exchangeRatesAsOf: '2025-01-01',
};

export const insightsByCountryFixture = [
  {
    country: 'US',
    countryName: 'United States',
    currency: 'USD',
    headcount: 3142,
    minSalary: 51000,
    maxSalary: 264000,
    averageSalary: 123000,
    medianSalary: 112000,
    averageSalaryUsd: 123000,
  },
  {
    country: 'IN',
    countryName: 'India',
    currency: 'INR',
    headcount: 2480,
    minSalary: 720000,
    maxSalary: 4800000,
    averageSalary: 2100000,
    medianSalary: 1800000,
    averageSalaryUsd: 25000,
  },
];

export const insightsByJobTitleFixture = {
  country: 'IN',
  currency: 'INR',
  items: [
    {
      jobTitle: 'Software Engineer',
      headcount: 642,
      minSalary: 1200000,
      maxSalary: 3500000,
      averageSalary: 2100000,
      medianSalary: 2000000,
    },
    {
      jobTitle: 'Product Manager',
      headcount: 218,
      minSalary: 1500000,
      maxSalary: 4000000,
      averageSalary: 2500000,
      medianSalary: 2400000,
    },
  ],
};

export const insightsByDepartmentFixture = [
  {
    department: 'Engineering',
    headcount: 4200,
    averageSalaryUsd: 112000,
    totalPayrollUsd: 470400000,
  },
  {
    department: 'Product',
    headcount: 800,
    averageSalaryUsd: 108000,
    totalPayrollUsd: 86400000,
  },
];

export const metaFiltersFixture = {
  countries: [
    { code: 'IN', name: 'India', currency: 'INR' },
    { code: 'US', name: 'United States', currency: 'USD' },
  ],
  departments: ['Engineering', 'Product'],
  jobTitles: ['Software Engineer', 'Product Manager'],
  employmentTypes: ['FULL_TIME', 'PART_TIME', 'CONTRACT'],
};

/** Newest first — matches GET /employees/:id/salary-history. */
export const salaryHistoryFixture = [
  {
    id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    previousSalary: 1850000,
    newSalary: 2000000,
    currency: 'INR',
    effectiveDate: '2025-04-01',
    reason: 'Annual appraisal',
    changedAt: '2025-03-15T10:00:00.000Z',
  },
  {
    id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    previousSalary: null,
    newSalary: 1850000,
    currency: 'INR',
    effectiveDate: '2021-04-12',
    reason: 'Initial salary',
    changedAt: '2021-04-12T00:00:00.000Z',
  },
];
