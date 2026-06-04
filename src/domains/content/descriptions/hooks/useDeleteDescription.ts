import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { softDeleteCoinDescriptionApiV1AdminContentDescriptionsDescriptionUuidDelete } from 'src/api/generated/api';

type DeleteVars = { id: string };

type UseDeleteDescriptionOptions = Omit<
  UseMutationOptions<void, any, DeleteVars, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useDeleteDescription = (
  onSuccess?: (data: void, variables: DeleteVars, context: unknown) => void,
  signal?: AbortSignal,
  options?: UseDeleteDescriptionOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<void, any, DeleteVars, unknown>({
    mutationKey: ['softDeleteCoinDescriptionApiV1AdminContentDescriptionsDescriptionUuidDelete'],
    mutationFn: ({ id }) =>
      softDeleteCoinDescriptionApiV1AdminContentDescriptionsDescriptionUuidDelete(id, signal).then(
        () => undefined
      ),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-descriptions'] });
    },
    ...options,
  });
};
