import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateUiElementApiV1AdminUiElementsUiElementUuidPut } from 'src/api/generated/api';

import {
  mapUpdateElementInput,
  type MappedUpdateElementInput,
} from '../mappers/update-element.mapper';

type OnSuccessCallback = (
  data: void,
  variables: MappedUpdateElementInput,
  context: unknown
) => void;

type UseUpdateElementOptions = Omit<
  UseMutationOptions<void, any, MappedUpdateElementInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useUpdateElement = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUpdateElementOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<void, any, MappedUpdateElementInput, unknown>({
    mutationKey: ['updateUiElementApiV1AdminUiElementsUiElementUuidPut'],
    mutationFn: (rawData: MappedUpdateElementInput) => {
      const { id, ...data } = mapUpdateElementInput(rawData);
      return updateUiElementApiV1AdminUiElementsUiElementUuidPut(id, data, signal);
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
