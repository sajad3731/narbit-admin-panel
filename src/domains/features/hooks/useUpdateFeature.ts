import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateFeatureApiV1AdminFeaturesFeatureUuidPut } from '@/api/generated/api';

import {
  mapUpdateFeatureInput,
  type MappedUpdateFeatureInput,
} from '@/domains/features/mappers/update-feature.mapper';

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
      queryClient.invalidateQueries({ queryKey: ['features'] });
    },
    ...options,
  });
};
