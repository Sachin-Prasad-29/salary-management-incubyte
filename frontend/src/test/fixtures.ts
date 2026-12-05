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

export const employeesListFixture = {
  data: [employeeFixture],
  meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
};

export const insightsSummaryFixture = {
  headcount: 10000,
  countryCount: 8,
  totalPayrollUsd: 500000000,
  averageSalaryUsd: 50000,
  medianSalaryUsd: 45000,
  exchangeRatesAsOf: '2025-01-01',
};

export const metaFiltersFixture = {
  countries: [
    { code: 'IN', name: 'India', currency: 'INR' },
    { code: 'US', name: 'United States', currency: 'USD' },
  ],
  departments: ['Engineering'],
  jobTitles: ['Software Engineer'],
  employmentTypes: ['FULL_TIME', 'PART_TIME', 'CONTRACT'],
};
