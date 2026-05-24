import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateKycLimitationConfigApiV1AdminFiatKycLimitationConfigsKycLimitationConfigUuidPut } from 'src/api/generated/api';

import {
  mapUpdateKycLimitationConfigs,
  mapUpdateKycLimitationConfigsInput,
} from '../mappers/update-kyc-limitation-configs.mapper';

type Input = Parameters<typeof mapUpdateKycLimitationConfigsInput>[0];
type Output = ReturnType<typeof mapUpdateKycLimitationConfigs>;

type OnSuccessCallback = (data: Output, variables: Input, context: unknown) => void;

type UseUpdateKycLimitationConfigsOptions = Omit<
  UseMutationOptions<Output, any, Input, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useUpdateKycLimitationConfigs = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUpdateKycLimitationConfigsOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<Output, any, Input, unknown>({
    mutationKey: [
      'updateKycLimitationConfigApiV1AdminFiatKycLimitationConfigsKycLimitationConfigUuidPut',
    ],
    mutationFn: async (rawData: Input) => {
      const { id, ...data } = mapUpdateKycLimitationConfigsInput(rawData);

      const res =
        await updateKycLimitationConfigApiV1AdminFiatKycLimitationConfigsKycLimitationConfigUuidPut(
          id,
          data,
          signal
        );

      return mapUpdateKycLimitationConfigs(res);
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['kyc-limitation'] });
    },
    ...options,
  });
};
