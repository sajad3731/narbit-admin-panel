import type { UseMutationOptions } from '@tanstack/react-query';
import type { CoinArticleOutputDTOV1 } from 'src/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { restoreCoinArticleApiV1AdminContentArticlesArticleUuidRestorePost } from 'src/api/generated/api';

type RestoreVars = { id: string };

type UseRestoreArticleOptions = Omit<
  UseMutationOptions<CoinArticleOutputDTOV1, any, RestoreVars, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useRestoreArticle = (
  onSuccess?: (data: CoinArticleOutputDTOV1, variables: RestoreVars, context: unknown) => void,
  signal?: AbortSignal,
  options?: UseRestoreArticleOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<CoinArticleOutputDTOV1, any, RestoreVars, unknown>({
    mutationKey: ['restoreCoinArticleApiV1AdminContentArticlesArticleUuidRestorePost'],
    mutationFn: ({ id }) =>
      restoreCoinArticleApiV1AdminContentArticlesArticleUuidRestorePost(id, signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-articles'] });
    },
    ...options,
  });
};
