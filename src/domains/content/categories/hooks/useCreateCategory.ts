import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  type CoinCategoryOutputDTOV1,
  createCoinCategoryApiV1AdminContentCategoriesPost,
} from 'src/api/generated/api';

import {
  mapCreateCategoryInput,
  type MappedCreateCategoryInput,
} from '../mappers/create-category.mapper';

type OnSuccessCallback = (
  data: CoinCategoryOutputDTOV1,
  variables: MappedCreateCategoryInput,
  context: unknown
) => void;

type UseCreateCategoryOptions = Omit<
  UseMutationOptions<CoinCategoryOutputDTOV1, any, MappedCreateCategoryInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useCreateCategory = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCreateCategoryOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<CoinCategoryOutputDTOV1, any, MappedCreateCategoryInput, unknown>({
    mutationKey: ['createCoinCategoryApiV1AdminContentCategoriesPost'],
    mutationFn: (rawData: MappedCreateCategoryInput) =>
      createCoinCategoryApiV1AdminContentCategoriesPost(mapCreateCategoryInput(rawData), signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-categories'] });
    },
    ...options,
  });
};
