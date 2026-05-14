import type { UseMutationOptions } from '@tanstack/react-query';
import type { UIComponentConfigOutputDTOV1 } from 'src/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateUiComponentConfigApiV1AdminUiComponentConfigsUiComponentConfigUuidPut } from 'src/api/generated/api';

import {
  mapUpdateComponentInput,
  type MappedUpdateComponentInput,
} from '../mappers/update-component.mapper';

type OnSuccessCallback = (
  data: UIComponentConfigOutputDTOV1,
  variables: MappedUpdateComponentInput,
  context: unknown
) => void;

type UseUpdateComponentOptions = Omit<
  UseMutationOptions<UIComponentConfigOutputDTOV1, any, MappedUpdateComponentInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useUpdateComponent = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUpdateComponentOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<UIComponentConfigOutputDTOV1, any, MappedUpdateComponentInput, unknown>({
    mutationKey: ['updateUiComponentConfigApiV1AdminUiComponentConfigsUiComponentConfigUuidPut'],
    mutationFn: (rawData: MappedUpdateComponentInput) => {
      const { id, ...data } = mapUpdateComponentInput(rawData);
      return updateUiComponentConfigApiV1AdminUiComponentConfigsUiComponentConfigUuidPut(
        id,
        data,
        signal
      );
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      // Invalidate all search queries
      queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] ===
          'https://beta-backoffice.devnar.surf/api/v1/admin/ui-component-configs',
      });
      // queryClient.invalidateQueries({
      //   predicate: (query) => {
      //     const queryKey = String(query.queryKey[0] || '');
      //     return queryKey.includes('/api/v1/admin/notification-configs');
      //   },
      // });
    },
    ...options,
  });
};
