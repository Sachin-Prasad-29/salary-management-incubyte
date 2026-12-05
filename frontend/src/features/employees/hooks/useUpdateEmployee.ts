import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateEmployee } from '../../../api/employees';
import type { UpdateEmployeeInput } from '../../../api/types';

function isEmployeeListQuery(queryKey: readonly unknown[]) {
  return queryKey[0] === 'employees' && typeof queryKey[1] === 'object';
}

export function useUpdateEmployee(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateEmployeeInput) => updateEmployee(id, input),
    onSuccess: async (employee) => {
      queryClient.setQueryData(['employees', id], employee);
      await queryClient.invalidateQueries({
        predicate: (query) => isEmployeeListQuery(query.queryKey),
      });
    },
  });
}
