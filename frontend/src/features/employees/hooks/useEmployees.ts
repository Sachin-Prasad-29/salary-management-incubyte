import { useQuery } from '@tanstack/react-query';
import { listEmployees } from '../../../api/employees';
import type { ListEmployeesParams } from '../../../api/types';

export function useEmployees(params: ListEmployeesParams) {
  return useQuery({
    queryKey: ['employees', params],
    queryFn: () => listEmployees(params),
  });
}
