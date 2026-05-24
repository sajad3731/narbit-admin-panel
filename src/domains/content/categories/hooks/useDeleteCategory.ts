import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { softDeleteCoinCategoryApiV1AdminContentCategoriesCategoryUuidDelete } from 'src/api/generated/api';

type DeleteVars = { id: string };

type UseDeleteCategoryOptions = Omit<
  UseMutationOptions<void, any, DeleteVars, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useDeleteCategory = (
  onSuccess?: (data: void, variables: DeleteVars, context: unknown) => void,
  signal?: AbortSignal,
  options?: UseDeleteCategoryOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<void, any, DeleteVars, unknown>({
    mutationKey: ['softDeleteCoinCategoryApiV1AdminContentCategoriesCategoryUuidDelete'],
    mutationFn: ({ id }) =>
      softDeleteCoinCategoryApiV1AdminContentCategoriesCategoryUuidDelete(id, signal).then(
        () => undefined
      ),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-categories'] });
    },
    ...options,
  });
};
