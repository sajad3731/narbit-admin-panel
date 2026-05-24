import type { UseMutationOptions } from '@tanstack/react-query';
import type { CoinCategoryOutputDTOV1 } from 'src/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateCoinCategoryApiV1AdminContentCategoriesCategoryUuidPatch } from 'src/api/generated/api';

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
    mutationKey: ['updateCoinCategoryApiV1AdminContentCategoriesCategoryUuidPatch'],
    mutationFn: (rawData: MappedUpdateCategoryInput) => {
      const { id, ...data } = mapUpdateCategoryInput(rawData);
      return updateCoinCategoryApiV1AdminContentCategoriesCategoryUuidPatch(id, data, signal);
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-categories'] });
    },
    ...options,
  });
};
