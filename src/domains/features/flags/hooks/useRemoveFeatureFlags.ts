import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { userRemoveAllFeatureFlagsForFeature } from '@/api/generated/api';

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
    mutationKey: ['userRemoveAllFeatureFlagsForFeature'],
    mutationFn: (id: string) => userRemoveAllFeatureFlagsForFeature(id, signal),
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
