import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteEmployee } from '../../../api/employees';

export function useDeleteEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteEmployee(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['employees'] });
    },
  });
}
