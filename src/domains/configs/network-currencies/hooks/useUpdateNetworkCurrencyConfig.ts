import type { UseMutationOptions } from '@tanstack/react-query';
import type { NetworkCurrencyConfigOutputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { cryptoUpdateNetworkCurrencyConfig } from '@/api/generated/api';

import {
  mapUpdateNetworkCurrencyConfigInput,
  type MappedUpdateNetworkCurrencyConfigInput,
} from '../mappers/update-network-currency-config.mapper';

type OnSuccessCallback = (
  data: NetworkCurrencyConfigOutputDTOV1,
  variables: MappedUpdateNetworkCurrencyConfigInput,
  context: unknown
) => void;

type UseUpdateNetworkCurrencyConfigOptions = Omit<
  UseMutationOptions<
    NetworkCurrencyConfigOutputDTOV1,
    any,
    MappedUpdateNetworkCurrencyConfigInput,
    unknown
  >,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useUpdateNetworkCurrencyConfig = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUpdateNetworkCurrencyConfigOptions
) => {
  const queryClient = useQueryClient();
  return useMutation<
    NetworkCurrencyConfigOutputDTOV1,
    any,
    MappedUpdateNetworkCurrencyConfigInput,
    unknown
  >({
    mutationKey: ['cryptoUpdateNetworkCurrencyConfig'],
    mutationFn: (rawData: MappedUpdateNetworkCurrencyConfigInput) => {
      const { id, ...data } = mapUpdateNetworkCurrencyConfigInput(rawData);
      return cryptoUpdateNetworkCurrencyConfig(id, data, signal);
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['network-currency-configs'] });
    },
    ...options,
  });
};
