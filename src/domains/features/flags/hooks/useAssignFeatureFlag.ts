import type { UserFeatureFlagOutputDTOV1 } from '@/api/generated/api';
import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { assignFeatureFlagApiV1AdminFeaturesFeatureUuidFlagsPost } from '@/api/generated/api';

import {
  mapAssignFeatureFlag,
  mapAssignFeatureFlagInput,
  type MappedAssignFeatureFlag,
  type MappedAssignFeatureFlagInput,
} from '@/domains/features/flags/mappers/assign-feature-flag.mapper';

type OnSuccessCallback = (
  data: MappedAssignFeatureFlag[],
  variables: MappedAssignFeatureFlagInput,
  context: unknown
) => void;

type UseAssignFeatureFlagOptions = Omit<
  UseMutationOptions<Array<UserFeatureFlagOutputDTOV1>, any, MappedAssignFeatureFlagInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useAssignFeatureFlag = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseAssignFeatureFlagOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<Array<UserFeatureFlagOutputDTOV1>, any, MappedAssignFeatureFlagInput, unknown>(
    {
      mutationKey: ['assignFeatureFlagApiV1AdminFeaturesFeatureUuidFlagsPost'],
      mutationFn: (rawData: MappedAssignFeatureFlagInput) => {
        const { id, ...data } = mapAssignFeatureFlagInput(rawData);
        return assignFeatureFlagApiV1AdminFeaturesFeatureUuidFlagsPost(id, data, signal);
      },
      onSuccess: (data, variables, context) => {
        onSuccess?.(data.map(mapAssignFeatureFlag), variables, context);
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
    }
  );
};
