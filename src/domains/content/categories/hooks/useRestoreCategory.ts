import type { UseMutationOptions } from '@tanstack/react-query';
import type { CoinCategoryOutputDTOV1 } from 'src/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { restoreCoinCategoryApiV1AdminContentCategoriesCategoryUuidRestorePost } from 'src/api/generated/api';

type RestoreVars = { id: string };

type UseRestoreCategoryOptions = Omit<
  UseMutationOptions<CoinCategoryOutputDTOV1, any, RestoreVars, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useRestoreCategory = (
  onSuccess?: (data: CoinCategoryOutputDTOV1, variables: RestoreVars, context: unknown) => void,
  signal?: AbortSignal,
  options?: UseRestoreCategoryOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<CoinCategoryOutputDTOV1, any, RestoreVars, unknown>({
    mutationKey: ['restoreCoinCategoryApiV1AdminContentCategoriesCategoryUuidRestorePost'],
    mutationFn: ({ id }) =>
      restoreCoinCategoryApiV1AdminContentCategoriesCategoryUuidRestorePost(id, signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-categories'] });
    },
    ...options,
  });
};
