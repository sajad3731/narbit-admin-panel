import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  type CoinCategoryMembershipOutputDTOV1,
  contentCreateCoinCategoryMembership,
} from '@/api/generated/api';

import {
  mapCreateMembershipInput,
  type MappedCreateMembershipInput,
} from '../mappers/search-membership.mapper';

type CreateVars = { categoryId: string } & MappedCreateMembershipInput;

type UseCreateMembershipOptions = Omit<
  UseMutationOptions<CoinCategoryMembershipOutputDTOV1, any, CreateVars, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useCreateMembership = (
  onSuccess?: (
    data: CoinCategoryMembershipOutputDTOV1,
    variables: CreateVars,
    context: unknown
  ) => void,
  signal?: AbortSignal,
  options?: UseCreateMembershipOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<CoinCategoryMembershipOutputDTOV1, any, CreateVars, unknown>({
    mutationKey: ['contentCreateCoinCategoryMembership'],
    mutationFn: ({ categoryId, ...rest }) =>
      contentCreateCoinCategoryMembership(categoryId, mapCreateMembershipInput(rest), signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-categories'] });
    },
    ...options,
  });
};
