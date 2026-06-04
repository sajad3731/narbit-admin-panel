import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { FiatConfigOutputDTOV1 } from 'src/api/generated/api';
import { createFiatConfigApiV1AdminFiatConfigsPost } from 'src/api/generated/api';

import {
  mapCreateFiatConfigsInput,
  type MappedCreateFiatConfigsInput,
} from '../mappers/create-fiat-configs.mapper';

type OnSuccessCallback = (
  data: FiatConfigOutputDTOV1,
  variables: MappedCreateFiatConfigsInput,
  context: unknown
) => void;

type UseCreateFiatConfigsOptions = Omit<
  UseMutationOptions<FiatConfigOutputDTOV1, any, MappedCreateFiatConfigsInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useCreateFiatConfigs = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCreateFiatConfigsOptions
) => {
  const queryClient = useQueryClient();
  return useMutation<FiatConfigOutputDTOV1, any, MappedCreateFiatConfigsInput, unknown>({
    mutationKey: ['createFiatConfigApiV1AdminFiatConfigsPost'],
    mutationFn: (rawData: MappedCreateFiatConfigsInput) =>
      createFiatConfigApiV1AdminFiatConfigsPost(mapCreateFiatConfigsInput(rawData), signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['fiat-configs'] });
    },
    ...options,
  });
};
