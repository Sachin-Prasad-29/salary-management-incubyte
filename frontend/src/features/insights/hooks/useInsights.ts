import { useQuery } from '@tanstack/react-query';
import {
  getInsightsByCountry,
  getInsightsByDepartment,
  getInsightsByJobTitle,
  getInsightsSummary,
} from '../../../api/insights';

export function useInsightsSummary() {
  return useQuery({
    queryKey: ['insights', 'summary'],
    queryFn: getInsightsSummary,
  });
}

export function useInsightsByCountry() {
  return useQuery({
    queryKey: ['insights', 'by-country'],
    queryFn: getInsightsByCountry,
  });
}

export function useInsightsByJobTitle(country: string | null) {
  return useQuery({
    queryKey: ['insights', 'by-job-title', country],
    queryFn: () => getInsightsByJobTitle(country!),
    enabled: Boolean(country),
  });
}

export function useInsightsByDepartment() {
  return useQuery({
    queryKey: ['insights', 'by-department'],
    queryFn: getInsightsByDepartment,
  });
}
