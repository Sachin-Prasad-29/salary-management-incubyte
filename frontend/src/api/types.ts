export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT';

export type Employee = {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  jobTitle: string;
  department: string;
  country: string;
  currency: string;
  employmentType: EmploymentType | string;
  hireDate: string;
  salary: number;
  createdAt: string;
  updatedAt: string;
};

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type Paginated<T> = {
  data: T[];
  meta: PaginationMeta;
};

export type CreateEmployeeInput = {
  employeeCode: string;
  fullName: string;
  email: string;
  jobTitle: string;
  department: string;
  country: string;
  employmentType: string;
  hireDate: string;
  salary: number;
};

export type UpdateEmployeeInput = {
  employeeCode?: string;
  fullName?: string;
  email?: string;
  jobTitle?: string;
  department?: string;
  employmentType?: string;
  hireDate?: string;
};

export type ChangeSalaryInput = {
  newSalary: number;
  reason: string;
  effectiveDate: string;
};

export type SalaryHistoryEntry = {
  id: string;
  previousSalary: number | null;
  newSalary: number;
  currency: string;
  effectiveDate: string;
  reason: string;
  changedAt: string;
};

export type ListEmployeesParams = {
  page?: number;
  limit?: number;
  search?: string;
  country?: string;
  department?: string;
  jobTitle?: string;
  sortBy?: 'fullName' | 'hireDate' | 'salary' | 'employeeCode';
  sortOrder?: 'asc' | 'desc';
};

export type MetaFilters = {
  countries: { code: string; name: string; currency: string }[];
  departments: string[];
  jobTitles: string[];
  employmentTypes: string[];
};

export type InsightsSummary = {
  headcount: number;
  countryCount: number;
  totalPayrollUsd: number;
  averageSalaryUsd: number;
  medianSalaryUsd: number;
  exchangeRatesAsOf: string;
};

export type CountryInsight = {
  country: string;
  countryName: string;
  currency: string;
  headcount: number;
  minSalary: number;
  maxSalary: number;
  averageSalary: number;
  medianSalary: number;
  averageSalaryUsd: number;
};

export type JobTitleInsightItem = {
  jobTitle: string;
  headcount: number;
  minSalary: number;
  maxSalary: number;
  averageSalary: number;
  medianSalary: number;
};

export type JobTitleInsights = {
  country: string;
  currency: string;
  items: JobTitleInsightItem[];
};

export type DepartmentInsight = {
  department: string;
  headcount: number;
  averageSalaryUsd: number;
  totalPayrollUsd: number;
};
