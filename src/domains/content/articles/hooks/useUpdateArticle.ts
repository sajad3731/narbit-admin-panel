import type { UseMutationOptions } from '@tanstack/react-query';
import type { CoinArticleOutputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { contentUpdateCoinArticle } from '@/api/generated/api';

import {
  mapUpdateArticleInput,
  type MappedUpdateArticleInput,
} from '../mappers/update-article.mapper';

type OnSuccessCallback = (
  data: CoinArticleOutputDTOV1,
  variables: MappedUpdateArticleInput,
  context: unknown
) => void;

type UseUpdateArticleOptions = Omit<
  UseMutationOptions<CoinArticleOutputDTOV1, any, MappedUpdateArticleInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useUpdateArticle = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUpdateArticleOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<CoinArticleOutputDTOV1, any, MappedUpdateArticleInput, unknown>({
    mutationKey: ['contentUpdateCoinArticle'],
    mutationFn: (rawData: MappedUpdateArticleInput) => {
      const { id, ...data } = mapUpdateArticleInput(rawData);
      return contentUpdateCoinArticle(id, data, signal);
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-articles'] });
    },
    ...options,
  });
};
