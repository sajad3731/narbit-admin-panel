import type { UseMutationOptions } from '@tanstack/react-query';
import type { NetworkCurrencyConfigOutputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { cryptoCreateNetworkCurrencyConfig } from '@/api/generated/api';

import {
  mapCreateNetworkCurrencyConfigInput,
  type MappedCreateNetworkCurrencyConfigInput,
} from '../mappers/create-network-currency-config.mapper';

type OnSuccessCallback = (
  data: NetworkCurrencyConfigOutputDTOV1,
  variables: MappedCreateNetworkCurrencyConfigInput,
  context: unknown
) => void;

type UseCreateNetworkCurrencyConfigOptions = Omit<
  UseMutationOptions<
    NetworkCurrencyConfigOutputDTOV1,
    any,
    MappedCreateNetworkCurrencyConfigInput,
    unknown
  >,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useCreateNetworkCurrencyConfig = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCreateNetworkCurrencyConfigOptions
) => {
  const queryClient = useQueryClient();
  return useMutation<
    NetworkCurrencyConfigOutputDTOV1,
    any,
    MappedCreateNetworkCurrencyConfigInput,
    unknown
  >({
    mutationKey: ['cryptoCreateNetworkCurrencyConfig'],
    mutationFn: (rawData: MappedCreateNetworkCurrencyConfigInput) =>
      cryptoCreateNetworkCurrencyConfig(mapCreateNetworkCurrencyConfigInput(rawData), signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['network-currency-configs'] });
    },
    ...options,
  });
};
