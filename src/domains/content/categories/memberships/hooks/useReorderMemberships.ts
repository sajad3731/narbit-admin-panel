import type { UseMutationOptions } from '@tanstack/react-query';
import type { CoinCategoryMembershipListOutputDTOV1 } from 'src/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { reorderCoinCategoryMembershipsApiV1AdminContentCategoriesCategoryUuidMembershipsReorderPatch } from 'src/api/generated/api';

import {
  mapReorderMembershipsInput,
  type MappedReorderMembershipsInput,
} from '../mappers/membership.mapper';

type ReorderVars = { categoryId: string } & MappedReorderMembershipsInput;

type UseReorderMembershipsOptions = Omit<
  UseMutationOptions<CoinCategoryMembershipListOutputDTOV1, any, ReorderVars, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useReorderMemberships = (
  onSuccess?: (
    data: CoinCategoryMembershipListOutputDTOV1,
    variables: ReorderVars,
    context: unknown
  ) => void,
  signal?: AbortSignal,
  options?: UseReorderMembershipsOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<CoinCategoryMembershipListOutputDTOV1, any, ReorderVars, unknown>({
    mutationKey: [
      'reorderCoinCategoryMembershipsApiV1AdminContentCategoriesCategoryUuidMembershipsReorderPatch',
    ],
    mutationFn: ({ categoryId, items }) =>
      reorderCoinCategoryMembershipsApiV1AdminContentCategoriesCategoryUuidMembershipsReorderPatch(
        categoryId,
        mapReorderMembershipsInput({ items }),
        signal
      ),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-categories'] });
    },
    ...options,
  });
};
