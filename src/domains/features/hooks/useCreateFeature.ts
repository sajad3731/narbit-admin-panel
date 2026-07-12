import type { UseMutationOptions } from '@tanstack/react-query';
import type { FeatureOutputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createFeatureApiV1AdminFeaturesPost } from '@/api/generated/api';

import {
  mapCreateFeature,
  mapCreateFeatureInput,
  type MappedCreateFeature,
  type MappedCreateFeatureInput,
} from '@/domains/features/mappers/create-feature.mapper';

type OnSuccessCallback = (
  data: MappedCreateFeature,
  variables: MappedCreateFeatureInput,
  context: unknown
) => void;

type UseCreateFeatureOptions = Omit<
  UseMutationOptions<FeatureOutputDTOV1, any, MappedCreateFeatureInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useCreateFeature = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCreateFeatureOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<FeatureOutputDTOV1, any, MappedCreateFeatureInput, unknown>({
    mutationKey: ['createFeatureApiV1AdminFeaturesPost'],
    mutationFn: (rawData: MappedCreateFeatureInput) =>
      createFeatureApiV1AdminFeaturesPost(mapCreateFeatureInput(rawData), signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(mapCreateFeature(data), variables, context);
      queryClient.invalidateQueries({ queryKey: ['features'] });
    },
    ...options,
  });
};
