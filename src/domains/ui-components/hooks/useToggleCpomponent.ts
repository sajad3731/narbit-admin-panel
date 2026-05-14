import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { toggleUiComponentConfigApiV1AdminUiComponentConfigsUiComponentConfigUuidTogglePatch } from 'src/api/generated/api';

import {
  mapToggleComponentInput,
  type MappedToggleComponentInput,
} from '../mappers/toggle-component.mapper';

type OnSuccessCallback = (
  data: void,
  variables: MappedToggleComponentInput,
  context: unknown
) => void;

type UseToggleComponentOptions = Omit<
  UseMutationOptions<void, any, MappedToggleComponentInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useToggleComponent = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseToggleComponentOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<void, any, MappedToggleComponentInput, unknown>({
    mutationKey: [
      'toggleUiComponentConfigApiV1AdminUiComponentConfigsUiComponentConfigUuidTogglePatch',
    ],
    mutationFn: (rawData: MappedToggleComponentInput) => {
      const { id, ...data } = mapToggleComponentInput(rawData);
      return toggleUiComponentConfigApiV1AdminUiComponentConfigsUiComponentConfigUuidTogglePatch(
        id,
        data,
        signal
      );
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({
        predicate: (query) => {
          const queryKey = String(query.queryKey[0] || '');
          return queryKey.includes('/api/v1/admin/ui-component-configs');
        },
      });
    },
    ...options,
  });
};
