import type { UseMutationOptions } from '@tanstack/react-query';
import type { UIElementOutputDTOV1 } from 'src/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createUiElementApiV1AdminUiComponentConfigsUiComponentConfigUuidElementsPost } from 'src/api/generated/api';

import {
  mapCreateElement,
  mapCreateElementInput,
  type MappedCreateElement,
  type MappedCreateElementInput,
} from '../mappers/create-element.mapper';

type OnSuccessCallback = (
  data: MappedCreateElement,
  variables: MappedCreateElementInput,
  context: unknown
) => void;

type UseCreateElementOptions = Omit<
  UseMutationOptions<UIElementOutputDTOV1, any, MappedCreateElementInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useCreateElement = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCreateElementOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<UIElementOutputDTOV1, any, MappedCreateElementInput, unknown>({
    mutationKey: ['createUiElementApiV1AdminUiComponentConfigsUiComponentConfigUuidElementsPost'],
    mutationFn: (rawData: MappedCreateElementInput) => {
      const { id, ...data } = mapCreateElementInput(rawData);
      return createUiElementApiV1AdminUiComponentConfigsUiComponentConfigUuidElementsPost(
        id,
        data,
        signal
      );
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(mapCreateElement(data), variables, context);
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
