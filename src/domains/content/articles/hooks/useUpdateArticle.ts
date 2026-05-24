import type { UseMutationOptions } from '@tanstack/react-query';
import type { CoinArticleOutputDTOV1 } from 'src/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateCoinArticleApiV1AdminContentArticlesArticleUuidPatch } from 'src/api/generated/api';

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
    mutationKey: ['updateCoinArticleApiV1AdminContentArticlesArticleUuidPatch'],
    mutationFn: (rawData: MappedUpdateArticleInput) => {
      const { id, ...data } = mapUpdateArticleInput(rawData);
      return updateCoinArticleApiV1AdminContentArticlesArticleUuidPatch(id, data, signal);
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-articles'] });
    },
    ...options,
  });
};
