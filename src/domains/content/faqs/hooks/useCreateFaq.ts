import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  type CoinFaqOutputDTOV1,
  createCoinFaqApiV1AdminContentFaqsPost,
} from 'src/api/generated/api';

import { mapCreateFaqInput, type MappedCreateFaqInput } from '../mappers/create-faq.mapper';

type OnSuccessCallback = (
  data: CoinFaqOutputDTOV1,
  variables: MappedCreateFaqInput,
  context: unknown
) => void;

type UseCreateFaqOptions = Omit<
  UseMutationOptions<CoinFaqOutputDTOV1, any, MappedCreateFaqInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useCreateFaq = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCreateFaqOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<CoinFaqOutputDTOV1, any, MappedCreateFaqInput, unknown>({
    mutationKey: ['createCoinFaqApiV1AdminContentFaqsPost'],
    mutationFn: (rawData: MappedCreateFaqInput) =>
      createCoinFaqApiV1AdminContentFaqsPost(mapCreateFaqInput(rawData), signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-faqs'] });
    },
    ...options,
  });
};
