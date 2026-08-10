import type { BodyAdminUpdateAppConfig } from '@/api/generated/api';
import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { adminUpdateAppConfig } from '@/api/generated/api';

import {
  mapUpdateAppConfigsInput,
  type MappedUpdateAppConfigsInput,
} from '../mappers/update-app-configs.mapper';

type OnSuccessCallback = (
  data: BodyAdminUpdateAppConfig,
  variables: MappedUpdateAppConfigsInput,
  context: unknown
) => void;

type UseUpdateAppConfigsOptions = Omit<
  UseMutationOptions<BodyAdminUpdateAppConfig, any, MappedUpdateAppConfigsInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useUpdateAppConfigs = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUpdateAppConfigsOptions
) => {
  const queryClient = useQueryClient();
  return useMutation<BodyAdminUpdateAppConfig, any, MappedUpdateAppConfigsInput, unknown>({
    mutationKey: ['adminUpdateAppConfig'],
    mutationFn: (rawData: MappedUpdateAppConfigsInput) => {
      const { id, ...data } = mapUpdateAppConfigsInput(rawData);
      return adminUpdateAppConfig(id, data, signal);
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['app-configs'] });
    },
    ...options,
  });
};
