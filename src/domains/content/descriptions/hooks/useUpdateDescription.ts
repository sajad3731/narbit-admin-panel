import type { UseMutationOptions } from '@tanstack/react-query';
import type { CoinDescriptionOutputDTOV1 } from 'src/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateCoinDescriptionApiV1AdminContentDescriptionsDescriptionUuidPatch } from 'src/api/generated/api';

import {
  mapUpdateDescriptionInput,
  type MappedUpdateDescriptionInput,
} from '../mappers/update-description.mapper';

type OnSuccessCallback = (
  data: CoinDescriptionOutputDTOV1,
  variables: MappedUpdateDescriptionInput,
  context: unknown
) => void;

type UseUpdateDescriptionOptions = Omit<
  UseMutationOptions<CoinDescriptionOutputDTOV1, any, MappedUpdateDescriptionInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useUpdateDescription = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUpdateDescriptionOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<CoinDescriptionOutputDTOV1, any, MappedUpdateDescriptionInput, unknown>({
    mutationKey: ['updateCoinDescriptionApiV1AdminContentDescriptionsDescriptionUuidPatch'],
    mutationFn: (rawData: MappedUpdateDescriptionInput) => {
      const { id, ...data } = mapUpdateDescriptionInput(rawData);
      return updateCoinDescriptionApiV1AdminContentDescriptionsDescriptionUuidPatch(
        id,
        data,
        signal
      );
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-descriptions'] });
    },
    ...options,
  });
};
