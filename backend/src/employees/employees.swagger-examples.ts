import type { ApiBodyOptions } from '@nestjs/swagger';

type ExamplesObject = NonNullable<
  Extract<ApiBodyOptions, { schema: unknown }>['examples']
>;

export const CREATE_EMPLOYEE_EXAMPLES: ExamplesObject = {
  engineerInIndia: {
    summary: 'Full-time engineer in India (INR)',
    value: {
      employeeCode: 'EMP-10001',
      fullName: 'Priya Sharma',
      email: 'priya.sharma@acme.com',
      jobTitle: 'Software Engineer',
      department: 'Engineering',
      country: 'IN',
      employmentType: 'FULL_TIME',
      hireDate: '2024-01-15',
      salary: 1500000,
    },
  },
  contractorInUs: {
    summary: 'Contractor in the United States (USD)',
    value: {
      employeeCode: 'EMP-10002',
      fullName: 'John Smith',
      email: 'john.smith@acme.com',
      jobTitle: 'Product Designer',
      department: 'Design',
      country: 'US',
      employmentType: 'CONTRACT',
      hireDate: '2025-06-01',
      salary: 95000,
    },
  },
};

export const UPDATE_EMPLOYEE_EXAMPLES: ExamplesObject = {
  promotionTitle: {
    summary: 'New job title and department',
    value: {
      jobTitle: 'Senior Software Engineer',
      department: 'Platform',
    },
  },
  correctEmail: {
    summary: 'Correct an email address',
    value: { email: 'priya.s@acme.com' },
  },
};

export const CHANGE_SALARY_EXAMPLES: ExamplesObject = {
  annualAppraisal: {
    summary: 'Annual appraisal',
    value: {
      newSalary: 1800000,
      reason: 'Annual appraisal',
      effectiveDate: '2025-04-01',
    },
  },
  promotion: {
    summary: 'Promotion',
    value: {
      newSalary: 2200000,
      reason: 'Promotion to Senior Software Engineer',
      effectiveDate: '2026-01-01',
    },
  },
};
