import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createEmployee } from '../../../api/employees';
import type { CreateEmployeeInput } from '../../../api/types';

export function useCreateEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateEmployeeInput) => createEmployee(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['employees'] });
    },
  });
}
