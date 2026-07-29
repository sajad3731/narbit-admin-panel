import { useMutation } from '@tanstack/react-query';

import { adminDeleteUiElement } from '@/api/generated/api';

export const useDeleteElement = (onSuccess?: () => void) => {
  const mutation = useMutation({
    mutationKey: ['adminDeleteUiElement'],
    mutationFn: async ({ id, signal }: { id: string; signal?: AbortSignal }) =>
      adminDeleteUiElement(id, signal),
    onSuccess: () => {
      onSuccess?.();
    },
  });

  const mutateAsync = (id: string, signal?: AbortSignal) => mutation.mutateAsync({ id, signal });

  return {
    mutateAsync,
    isPending: mutation.isPending,
  };
};
