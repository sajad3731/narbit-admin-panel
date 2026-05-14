import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deleteUiElementApiV1AdminUiElementsUiElementUuidDelete } from 'src/api/generated/api';

type OnSuccessCallback = (data: void, variables: string, context: unknown) => void;

type UseUpdateElementOptions = Omit<
  UseMutationOptions<void, any, string, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useUpdateElement = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUpdateElementOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<void, any, string, unknown>({
    mutationKey: ['deleteUiElementApiV1AdminUiElementsUiElementUuidDelete'],
    mutationFn: (id: string) => deleteUiElementApiV1AdminUiElementsUiElementUuidDelete(id, signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      // Invalidate all search queries
      queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] ===
          'https://beta-backoffice.devnar.surf/api/v1/admin/ui-component-configs',
      });
      // queryClient.invalidateQueries({
      //   predicate: (query) => {
      //     const queryKey = String(query.queryKey[0] || '');
      //     return queryKey.includes('/api/v1/admin/notification-configs');
      //   },
      // });
    },
    ...options,
  });
};
