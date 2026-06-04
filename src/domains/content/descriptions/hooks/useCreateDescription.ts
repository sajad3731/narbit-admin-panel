import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  type CoinDescriptionOutputDTOV1,
  createCoinDescriptionApiV1AdminContentDescriptionsPost,
} from 'src/api/generated/api';

import {
  mapCreateDescriptionInput,
  type MappedCreateDescriptionInput,
} from '../mappers/create-description.mapper';

type OnSuccessCallback = (
  data: CoinDescriptionOutputDTOV1,
  variables: MappedCreateDescriptionInput,
  context: unknown
) => void;

type UseCreateDescriptionOptions = Omit<
  UseMutationOptions<CoinDescriptionOutputDTOV1, any, MappedCreateDescriptionInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useCreateDescription = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCreateDescriptionOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<CoinDescriptionOutputDTOV1, any, MappedCreateDescriptionInput, unknown>({
    mutationKey: ['createCoinDescriptionApiV1AdminContentDescriptionsPost'],
    mutationFn: (rawData: MappedCreateDescriptionInput) =>
      createCoinDescriptionApiV1AdminContentDescriptionsPost(
        mapCreateDescriptionInput(rawData),
        signal
      ),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-descriptions'] });
    },
    ...options,
  });
};
