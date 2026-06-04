import type { UseMutationOptions } from '@tanstack/react-query';
import type { UserFeatureFlagOutputDTOV1 } from 'src/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { assignFeatureFlagApiV1AdminFeaturesFeatureUuidFlagsPost } from 'src/api/generated/api';

import {
  mapAssignFeatureFlag,
  mapAssignFeatureFlagInput,
  type MappedAssignFeatureFlag,
  type MappedAssignFeatureFlagInput,
} from '../mappers/assign-feature-flag.mapper';

type OnSuccessCallback = (
  data: MappedAssignFeatureFlag,
  variables: MappedAssignFeatureFlagInput,
  context: unknown
) => void;

type UseAssignFeatureFlagOptions = Omit<
  UseMutationOptions<UserFeatureFlagOutputDTOV1, any, MappedAssignFeatureFlagInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useAssignFeatureFlag = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseAssignFeatureFlagOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<UserFeatureFlagOutputDTOV1, any, MappedAssignFeatureFlagInput, unknown>({
    mutationKey: ['assignFeatureFlagApiV1AdminFeaturesFeatureUuidFlagsPost'],
    mutationFn: (rawData: MappedAssignFeatureFlagInput) => {
      const { featureUuid, data } = mapAssignFeatureFlagInput(rawData);
      return assignFeatureFlagApiV1AdminFeaturesFeatureUuidFlagsPost(featureUuid, data, signal);
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(mapAssignFeatureFlag(data), variables, context);
      // The feature list/detail queries use orval's default (URL) query keys,
      // so invalidate them by matching the features endpoint prefix.
      queryClient.invalidateQueries({
        predicate: (query) => {
          const key = String(query.queryKey[0] ?? '');
          return key.includes('/admin/features');
        },
      });
    },
    ...options,
  });
};
