import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { removeFeatureFlagApiV1AdminFeatureFlagsUserFeatureFlagUuidDelete } from '@/api/generated/api';

type OnSuccessCallback = (data: void, variables: string, context: unknown) => any;

type UseRemoveFeatureFlagOptions = Omit<
  UseMutationOptions<void, any, string, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useRemoveFeatureFlag = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseRemoveFeatureFlagOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<void, any, string, unknown>({
    mutationKey: ['removeFeatureFlagApiV1AdminFeatureFlagsUserFeatureFlagUuidDelete'],
    mutationFn: (id: string) =>
      removeFeatureFlagApiV1AdminFeatureFlagsUserFeatureFlagUuidDelete(id, signal),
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
