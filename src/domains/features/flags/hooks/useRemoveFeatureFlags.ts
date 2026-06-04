import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { removeAllFeatureFlagsForFeatureApiV1AdminFeaturesFeatureUuidFlagsDelete } from 'src/api/generated/api';

type OnSuccessCallback = (data: void, variables: string, context: unknown) => any;

type UseRemoveFeatureFlagsOptions = Omit<
  UseMutationOptions<void, any, string, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useRemoveFeatureFlags = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseRemoveFeatureFlagsOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<void, any, string, unknown>({
    mutationKey: ['removeAllFeatureFlagsForFeatureApiV1AdminFeaturesFeatureUuidFlagsDelete'],
    mutationFn: (id: string) =>
      removeAllFeatureFlagsForFeatureApiV1AdminFeaturesFeatureUuidFlagsDelete(id, signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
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
