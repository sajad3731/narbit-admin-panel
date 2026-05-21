import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  type OTCMarketConfigOutputDTOV1,
  createOtcMarketConfigApiV1AdminOtcMarketConfigsPost,
} from 'src/api/generated/api';

import {
  mapCreateMarketConfigsInput,
  type MappedCreateMarketConfigsInput,
} from '../mappers/create-market-configs.mapper';

type OnSuccessCallback = (
  data: OTCMarketConfigOutputDTOV1,
  variables: MappedCreateMarketConfigsInput,
  context: unknown
) => void;

type UseCreateMarketConfigsOptions = Omit<
  UseMutationOptions<OTCMarketConfigOutputDTOV1, any, MappedCreateMarketConfigsInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useCreateMarketConfigs = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCreateMarketConfigsOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<OTCMarketConfigOutputDTOV1, any, MappedCreateMarketConfigsInput, unknown>({
    mutationKey: ['createOtcMarketConfigApiV1AdminOtcMarketConfigsPost'],
    mutationFn: (rawData: MappedCreateMarketConfigsInput) =>
      createOtcMarketConfigApiV1AdminOtcMarketConfigsPost(
        mapCreateMarketConfigsInput(rawData),
        signal
      ),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      // Invalidate all search queries
      queryClient.invalidateQueries({ queryKey: ['markets'] });
    },
    ...options,
  });
};
