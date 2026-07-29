import type { UseMutationOptions } from '@tanstack/react-query';
import type { SearchCoinCategoryMembershipOutputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { contentReorderCoinCategoryMemberships } from '@/api/generated/api';

import {
  mapReorderMembershipsInput,
  type MappedReorderMembershipsInput,
} from '../mappers/search-membership.mapper';

type ReorderVars = { categoryId: string } & MappedReorderMembershipsInput;

type UseReorderMembershipsOptions = Omit<
  UseMutationOptions<SearchCoinCategoryMembershipOutputDTOV1, any, ReorderVars, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useReorderMemberships = (
  onSuccess?: (
    data: SearchCoinCategoryMembershipOutputDTOV1,
    variables: ReorderVars,
    context: unknown
  ) => void,
  signal?: AbortSignal,
  options?: UseReorderMembershipsOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<SearchCoinCategoryMembershipOutputDTOV1, any, ReorderVars, unknown>({
    mutationKey: ['contentReorderCoinCategoryMemberships'],
    mutationFn: ({ categoryId, items }) =>
      contentReorderCoinCategoryMemberships(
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
