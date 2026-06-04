import type { UseMutationOptions } from '@tanstack/react-query';
import type { CoinDescriptionOutputDTOV1 } from 'src/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { restoreCoinDescriptionApiV1AdminContentDescriptionsDescriptionUuidRestorePost } from 'src/api/generated/api';

type RestoreVars = { id: string };

type UseRestoreDescriptionOptions = Omit<
  UseMutationOptions<CoinDescriptionOutputDTOV1, any, RestoreVars, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useRestoreDescription = (
  onSuccess?: (data: CoinDescriptionOutputDTOV1, variables: RestoreVars, context: unknown) => void,
  signal?: AbortSignal,
  options?: UseRestoreDescriptionOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<CoinDescriptionOutputDTOV1, any, RestoreVars, unknown>({
    mutationKey: ['restoreCoinDescriptionApiV1AdminContentDescriptionsDescriptionUuidRestorePost'],
    mutationFn: ({ id }) =>
      restoreCoinDescriptionApiV1AdminContentDescriptionsDescriptionUuidRestorePost(id, signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-descriptions'] });
    },
    ...options,
  });
};
