import { apiFetch, buildQuery } from './client';
import type { CreateEmployeeInput, Employee, ListEmployeesParams, Paginated } from './types';

export function listEmployees(params: ListEmployeesParams = {}): Promise<Paginated<Employee>> {
  const query = buildQuery(params);
  return apiFetch<Paginated<Employee>>(`/employees${query ? `?${query}` : ''}`);
}

export function createEmployee(input: CreateEmployeeInput): Promise<Employee> {
  return apiFetch<Employee>('/employees', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}
