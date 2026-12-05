import { useQuery } from '@tanstack/react-query';
import { getEmployee } from '../../../api/employees';

export function useEmployee(id: string | undefined) {
  return useQuery({
    queryKey: ['employees', id],
    queryFn: () => getEmployee(id!),
    enabled: Boolean(id),
  });
}
