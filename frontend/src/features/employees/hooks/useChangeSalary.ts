import { useMutation, useQueryClient } from '@tanstack/react-query';
import { changeSalary } from '../../../api/employees';
import type { ChangeSalaryInput } from '../../../api/types';

function isEmployeeListQuery(queryKey: readonly unknown[]) {
  return queryKey[0] === 'employees' && typeof queryKey[1] === 'object';
}

export function useChangeSalary(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ChangeSalaryInput) => changeSalary(id, input),
    onSuccess: async (employee) => {
      queryClient.setQueryData(['employees', id], employee);
      await queryClient.invalidateQueries({ queryKey: ['employees', id, 'salary-history'] });
      await queryClient.invalidateQueries({
        predicate: (query) => isEmployeeListQuery(query.queryKey),
      });
    },
  });
}
