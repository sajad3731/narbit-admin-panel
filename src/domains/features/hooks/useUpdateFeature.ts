import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateFeatureApiV1AdminFeaturesFeatureUuidPut } from 'src/api/generated/api';

import {
  mapUpdateFeatureInput,
  type MappedUpdateFeatureInput,
} from '../mappers/update-feature.mapper';

type OnSuccessCallback = (
  data: void,
  variables: MappedUpdateFeatureInput,
  context: unknown
) => void;

type UseUpdateFeatureOptions = Omit<
  UseMutationOptions<void, any, MappedUpdateFeatureInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useUpdateFeature = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUpdateFeatureOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<void, any, MappedUpdateFeatureInput, unknown>({
    mutationKey: ['updateFeatureApiV1AdminFeaturesFeatureUuidPut'],
    mutationFn: (rawData: MappedUpdateFeatureInput) => {
      const { id, ...data } = mapUpdateFeatureInput(rawData);
      return updateFeatureApiV1AdminFeaturesFeatureUuidPut(id, data, signal);
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      // Invalidate all search queries
      queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] === 'https://beta-backoffice.devnar.surf/api/v1/admin/features',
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
