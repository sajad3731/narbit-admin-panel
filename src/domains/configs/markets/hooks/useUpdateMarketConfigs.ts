import type { UseMutationOptions } from '@tanstack/react-query';
import type { OTCMarketConfigOutputDTOV1 } from 'src/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateOtcMarketConfigApiV1AdminOtcMarketConfigsOtcMarketConfigUuidPut } from 'src/api/generated/api';

import {
  mapUpdateMarketConfigsInput,
  type MappedUpdateMarketConfigsInput,
} from '../mappers/update-market-configs.mapper';

type OnSuccessCallback = (
  data: OTCMarketConfigOutputDTOV1,
  variables: MappedUpdateMarketConfigsInput,
  context: unknown
) => void;

type UseUpdateMarketConfigsOptions = Omit<
  UseMutationOptions<OTCMarketConfigOutputDTOV1, any, MappedUpdateMarketConfigsInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useUpdateMarketConfigs = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUpdateMarketConfigsOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<OTCMarketConfigOutputDTOV1, any, MappedUpdateMarketConfigsInput, unknown>({
    mutationKey: ['updateOtcMarketConfigApiV1AdminOtcMarketConfigsOtcMarketConfigUuidPut'],
    mutationFn: (rawData: MappedUpdateMarketConfigsInput) => {
      const { id, ...data } = mapUpdateMarketConfigsInput(rawData);
      return updateOtcMarketConfigApiV1AdminOtcMarketConfigsOtcMarketConfigUuidPut(
        id,
        data,
        signal
      );
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      // Invalidate all search queries
      queryClient.invalidateQueries({ queryKey: ['markets'] });
    },
    ...options,
  });
};
