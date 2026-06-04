import type { UseMutationOptions } from '@tanstack/react-query';
import type { CoinFaqOutputDTOV1 } from 'src/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { restoreCoinFaqApiV1AdminContentFaqsFaqUuidRestorePost } from 'src/api/generated/api';

type RestoreVars = { id: string };

type UseRestoreFaqOptions = Omit<
  UseMutationOptions<CoinFaqOutputDTOV1, any, RestoreVars, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useRestoreFaq = (
  onSuccess?: (data: CoinFaqOutputDTOV1, variables: RestoreVars, context: unknown) => void,
  signal?: AbortSignal,
  options?: UseRestoreFaqOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<CoinFaqOutputDTOV1, any, RestoreVars, unknown>({
    mutationKey: ['restoreCoinFaqApiV1AdminContentFaqsFaqUuidRestorePost'],
    mutationFn: ({ id }) => restoreCoinFaqApiV1AdminContentFaqsFaqUuidRestorePost(id, signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-faqs'] });
    },
    ...options,
  });
};
