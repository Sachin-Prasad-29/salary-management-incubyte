import { useQuery } from '@tanstack/react-query';
import { getMetaFilters } from '../../../api/meta';

export function useMetaFilters() {
  return useQuery({
    queryKey: ['meta', 'filters'],
    queryFn: getMetaFilters,
    staleTime: 60_000,
  });
}
