import { useMutation } from '@tanstack/react-query';

import { deleteUiElementApiV1AdminUiElementsUiElementUuidDelete } from 'src/api/generated/api';

export const useDeleteElement = (onSuccess?: () => void) => {
  const mutation = useMutation({
    mutationKey: ['deleteUiElementApiV1AdminUiElementsUiElementUuidDelete'],
    mutationFn: async ({ id, signal }: { id: string; signal?: AbortSignal }) =>
      deleteUiElementApiV1AdminUiElementsUiElementUuidDelete(id, signal),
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
