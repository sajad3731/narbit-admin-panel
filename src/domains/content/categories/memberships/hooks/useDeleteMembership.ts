import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { softDeleteCoinCategoryMembershipApiV1AdminContentCategoriesCategoryUuidMembershipsMembershipUuidDelete } from 'src/api/generated/api';

type DeleteVars = { categoryId: string; membershipId: string };

type UseDeleteMembershipOptions = Omit<
  UseMutationOptions<void, any, DeleteVars, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useDeleteMembership = (
  onSuccess?: (data: void, variables: DeleteVars, context: unknown) => void,
  signal?: AbortSignal,
  options?: UseDeleteMembershipOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<void, any, DeleteVars, unknown>({
    mutationKey: [
      'softDeleteCoinCategoryMembershipApiV1AdminContentCategoriesCategoryUuidMembershipsMembershipUuidDelete',
    ],
    mutationFn: ({ categoryId, membershipId }) =>
      softDeleteCoinCategoryMembershipApiV1AdminContentCategoriesCategoryUuidMembershipsMembershipUuidDelete(
        categoryId,
        membershipId,
        signal
      ).then(() => undefined),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-categories'] });
    },
    ...options,
  });
};
