import type { UseMutationOptions } from '@tanstack/react-query';
import type { CoinFaqOutputDTOV1 } from 'src/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateCoinFaqApiV1AdminContentFaqsFaqUuidPatch } from 'src/api/generated/api';

import { mapUpdateFaqInput, type MappedUpdateFaqInput } from '../mappers/update-faq.mapper';

type OnSuccessCallback = (
  data: CoinFaqOutputDTOV1,
  variables: MappedUpdateFaqInput,
  context: unknown
) => void;

type UseUpdateFaqOptions = Omit<
  UseMutationOptions<CoinFaqOutputDTOV1, any, MappedUpdateFaqInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useUpdateFaq = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUpdateFaqOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<CoinFaqOutputDTOV1, any, MappedUpdateFaqInput, unknown>({
    mutationKey: ['updateCoinFaqApiV1AdminContentFaqsFaqUuidPatch'],
    mutationFn: (rawData: MappedUpdateFaqInput) => {
      const { id, ...data } = mapUpdateFaqInput(rawData);
      return updateCoinFaqApiV1AdminContentFaqsFaqUuidPatch(id, data, signal);
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-faqs'] });
    },
    ...options,
  });
};
