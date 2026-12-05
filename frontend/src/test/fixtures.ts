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

export const metaFiltersFixture = {
  countries: [
    { code: 'IN', name: 'India', currency: 'INR' },
    { code: 'US', name: 'United States', currency: 'USD' },
  ],
  departments: ['Engineering', 'Product'],
  jobTitles: ['Software Engineer', 'Product Manager'],
  employmentTypes: ['FULL_TIME', 'PART_TIME', 'CONTRACT'],
};
