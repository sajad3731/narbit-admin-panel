import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { type CoinArticleOutputDTOV1, contentCreateCoinArticle } from '@/api/generated/api';

import {
  mapCreateArticleInput,
  type MappedCreateArticleInput,
} from '../mappers/create-article.mapper';

type OnSuccessCallback = (
  data: CoinArticleOutputDTOV1,
  variables: MappedCreateArticleInput,
  context: unknown
) => void;

type UseCreateArticleOptions = Omit<
  UseMutationOptions<CoinArticleOutputDTOV1, any, MappedCreateArticleInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useCreateArticle = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCreateArticleOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<CoinArticleOutputDTOV1, any, MappedCreateArticleInput, unknown>({
    mutationKey: ['contentCreateCoinArticle'],
    mutationFn: (rawData: MappedCreateArticleInput) =>
      contentCreateCoinArticle(mapCreateArticleInput(rawData), signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-articles'] });
    },
    ...options,
  });
};
