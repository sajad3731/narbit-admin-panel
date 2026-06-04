import type { UseMutationOptions } from '@tanstack/react-query';
import type { UpdateAppConfigRestInputDTOV1 } from 'src/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateAppConfigApiV1AdminAppConfigsAppConfigUuidPut } from 'src/api/generated/api';

import {
  mapUpdateAppConfigsInput,
  type MappedUpdateAppConfigsInput,
} from '../mappers/update-app-configs.mapper';

type OnSuccessCallback = (
  data: UpdateAppConfigRestInputDTOV1,
  variables: MappedUpdateAppConfigsInput,
  context: unknown
) => void;

type UseUpdateAppConfigsOptions = Omit<
  UseMutationOptions<UpdateAppConfigRestInputDTOV1, any, MappedUpdateAppConfigsInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useUpdateAppConfigs = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUpdateAppConfigsOptions
) => {
  const queryClient = useQueryClient();
  return useMutation<UpdateAppConfigRestInputDTOV1, any, MappedUpdateAppConfigsInput, unknown>({
    mutationKey: ['updateAppConfigApiV1AdminAppConfigsAppConfigUuidPut'],
    mutationFn: (rawData: MappedUpdateAppConfigsInput) => {
      const { id, ...data } = mapUpdateAppConfigsInput(rawData);
      return updateAppConfigApiV1AdminAppConfigsAppConfigUuidPut(id, data, signal);
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['app-configs'] });
    },
    ...options,
  });
};
