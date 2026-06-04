import type { UseMutationOptions } from '@tanstack/react-query';
import type { UpdateFiatConfigRestInputDTOV1 } from 'src/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateFiatConfigApiV1AdminFiatConfigsFiatConfigUuidPut } from 'src/api/generated/api';

import {
  mapUpdateFiatConfigsInput,
  type MappedUpdateFiatConfigsInput,
} from '../mappers/update-fiat-configs.mapper';

type OnSuccessCallback = (
  data: UpdateFiatConfigRestInputDTOV1,
  variables: MappedUpdateFiatConfigsInput,
  context: unknown
) => void;

type UseUpdateFiatConfigsOptions = Omit<
  UseMutationOptions<UpdateFiatConfigRestInputDTOV1, any, MappedUpdateFiatConfigsInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useUpdateFiatConfigs = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUpdateFiatConfigsOptions
) => {
  const queryClient = useQueryClient();
  return useMutation<UpdateFiatConfigRestInputDTOV1, any, MappedUpdateFiatConfigsInput, unknown>({
    mutationKey: ['updateFiatConfigApiV1AdminFiatConfigsFiatConfigUuidPut'],
    mutationFn: (rawData: MappedUpdateFiatConfigsInput) => {
      const { id, ...data } = mapUpdateFiatConfigsInput(rawData);
      return updateFiatConfigApiV1AdminFiatConfigsFiatConfigUuidPut(id, data, signal);
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['fiat-configs'] });
    },
    ...options,
  });
};
