import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { softDeleteCoinFaqApiV1AdminContentFaqsFaqUuidDelete } from 'src/api/generated/api';

type DeleteVars = { id: string };

type UseDeleteFaqOptions = Omit<
  UseMutationOptions<void, any, DeleteVars, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useDeleteFaq = (
  onSuccess?: (data: void, variables: DeleteVars, context: unknown) => void,
  signal?: AbortSignal,
  options?: UseDeleteFaqOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<void, any, DeleteVars, unknown>({
    mutationKey: ['softDeleteCoinFaqApiV1AdminContentFaqsFaqUuidDelete'],
    mutationFn: ({ id }) =>
      softDeleteCoinFaqApiV1AdminContentFaqsFaqUuidDelete(id, signal).then(() => undefined),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-faqs'] });
    },
    ...options,
  });
};
