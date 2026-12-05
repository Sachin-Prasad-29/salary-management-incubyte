import { apiFetch, buildQuery } from './client';
import type {
  CountryInsight,
  DepartmentInsight,
  InsightsSummary,
  JobTitleInsights,
} from './types';

export function getInsightsSummary(): Promise<InsightsSummary> {
  return apiFetch<InsightsSummary>('/insights/summary');
}

export function getInsightsByCountry(): Promise<CountryInsight[]> {
  return apiFetch<CountryInsight[]>('/insights/by-country');
}

export function getInsightsByJobTitle(country: string): Promise<JobTitleInsights> {
  const query = buildQuery({ country });
  return apiFetch<JobTitleInsights>(`/insights/by-job-title?${query}`);
}

export function getInsightsByDepartment(): Promise<DepartmentInsight[]> {
  return apiFetch<DepartmentInsight[]>('/insights/by-department');
}
