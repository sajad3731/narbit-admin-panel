import type { UseMutationOptions } from '@tanstack/react-query';
import type { CoinCategoryMembershipOutputDTOV1 } from 'src/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { restoreCoinCategoryMembershipApiV1AdminContentCategoriesCategoryUuidMembershipsMembershipUuidRestorePost } from 'src/api/generated/api';

type RestoreVars = { categoryId: string; membershipId: string };

type UseRestoreMembershipOptions = Omit<
  UseMutationOptions<CoinCategoryMembershipOutputDTOV1, any, RestoreVars, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useRestoreMembership = (
  onSuccess?: (
    data: CoinCategoryMembershipOutputDTOV1,
    variables: RestoreVars,
    context: unknown
  ) => void,
  signal?: AbortSignal,
  options?: UseRestoreMembershipOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<CoinCategoryMembershipOutputDTOV1, any, RestoreVars, unknown>({
    mutationKey: [
      'restoreCoinCategoryMembershipApiV1AdminContentCategoriesCategoryUuidMembershipsMembershipUuidRestorePost',
    ],
    mutationFn: ({ categoryId, membershipId }) =>
      restoreCoinCategoryMembershipApiV1AdminContentCategoriesCategoryUuidMembershipsMembershipUuidRestorePost(
        categoryId,
        membershipId,
        signal
      ),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-categories'] });
    },
    ...options,
  });
};
