import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { contentSoftDeleteCoinArticle } from '@/api/generated/api';

type DeleteVars = { id: string };

type UseDeleteArticleOptions = Omit<
  UseMutationOptions<void, any, DeleteVars, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useDeleteArticle = (
  onSuccess?: (data: void, variables: DeleteVars, context: unknown) => void,
  signal?: AbortSignal,
  options?: UseDeleteArticleOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<void, any, DeleteVars, unknown>({
    mutationKey: ['contentSoftDeleteCoinArticle'],
    mutationFn: ({ id }) => contentSoftDeleteCoinArticle(id, signal).then(() => undefined),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-articles'] });
    },
    ...options,
  });
};
