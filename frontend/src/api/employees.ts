import { apiFetch, buildQuery } from './client';
import type {
  ChangeSalaryInput,
  CreateEmployeeInput,
  Employee,
  ListEmployeesParams,
  Paginated,
  SalaryHistoryEntry,
  UpdateEmployeeInput,
} from './types';

export function listEmployees(params: ListEmployeesParams = {}): Promise<Paginated<Employee>> {
  const query = buildQuery(params);
  return apiFetch<Paginated<Employee>>(`/employees${query ? `?${query}` : ''}`);
}

export function getEmployee(id: string): Promise<Employee> {
  return apiFetch<Employee>(`/employees/${id}`);
}

export function createEmployee(input: CreateEmployeeInput): Promise<Employee> {
  return apiFetch<Employee>('/employees', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateEmployee(id: string, input: UpdateEmployeeInput): Promise<Employee> {
  return apiFetch<Employee>(`/employees/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export function changeSalary(id: string, input: ChangeSalaryInput): Promise<Employee> {
  return apiFetch<Employee>(`/employees/${id}/salary`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export function getSalaryHistory(id: string): Promise<SalaryHistoryEntry[]> {
  return apiFetch<SalaryHistoryEntry[]>(`/employees/${id}/salary-history`);
}

export function deleteEmployee(id: string): Promise<void> {
  return apiFetch<void>(`/employees/${id}`, { method: 'DELETE' });
}
