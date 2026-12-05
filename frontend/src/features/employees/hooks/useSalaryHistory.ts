import { useQuery } from '@tanstack/react-query';
import { getSalaryHistory } from '../../../api/employees';

export function useSalaryHistory(id: string | undefined) {
  return useQuery({
    queryKey: ['employees', id, 'salary-history'],
    queryFn: () => getSalaryHistory(id!),
    enabled: Boolean(id),
  });
}
