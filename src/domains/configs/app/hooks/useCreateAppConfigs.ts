import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { AppConfigOutputDTOV1 } from '@/api/generated/api';
import { adminCreateAppConfig } from '@/api/generated/api';

import {
  mapCreateAppConfigsInput,
  type MappedCreateAppConfigsInput,
} from '../mappers/create-app-configs.mapper';

type OnSuccessCallback = (
  data: AppConfigOutputDTOV1,
  variables: MappedCreateAppConfigsInput,
  context: unknown
) => void;

type UseCreateAppConfigsOptions = Omit<
  UseMutationOptions<AppConfigOutputDTOV1, any, MappedCreateAppConfigsInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useCreateAppConfigs = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCreateAppConfigsOptions
) => {
  const queryClient = useQueryClient();
  return useMutation<AppConfigOutputDTOV1, any, MappedCreateAppConfigsInput, unknown>({
    mutationKey: ['adminCreateAppConfig'],
    mutationFn: (rawData: MappedCreateAppConfigsInput) =>
      adminCreateAppConfig(mapCreateAppConfigsInput(rawData), signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['app-configs'] });
    },
    ...options,
  });
};
