import type { UseMutationOptions } from '@tanstack/react-query';
import type { CoinCategoryOutputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { contentUpdateCoinCategory } from '@/api/generated/api';

import {
  mapUpdateCategoryInput,
  type MappedUpdateCategoryInput,
} from '../mappers/update-category.mapper';

type OnSuccessCallback = (
  data: CoinCategoryOutputDTOV1,
  variables: MappedUpdateCategoryInput,
  context: unknown
) => void;

type UseUpdateCategoryOptions = Omit<
  UseMutationOptions<CoinCategoryOutputDTOV1, any, MappedUpdateCategoryInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useUpdateCategory = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUpdateCategoryOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<CoinCategoryOutputDTOV1, any, MappedUpdateCategoryInput, unknown>({
    mutationKey: ['contentUpdateCoinCategory'],
    mutationFn: (rawData: MappedUpdateCategoryInput) => {
      const { id, ...data } = mapUpdateCategoryInput(rawData);
      return contentUpdateCoinCategory(id, data, signal);
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-categories'] });
    },
    ...options,
  });
};
