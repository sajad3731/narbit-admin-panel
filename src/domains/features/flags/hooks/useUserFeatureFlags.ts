import { useGetUserFeatureFlagsApiV1AdminUsersUserUuidFeatureFlagsGet } from '@/api/generated/api';

import { mapFeaturesFlags } from '@/domains/features/flags/mappers/features-flags.mapper';

type OriginalQueryOptions = Parameters<
  typeof useGetUserFeatureFlagsApiV1AdminUsersUserUuidFeatureFlagsGet
>;

export const useUserFeatureFlags = (userId?: string, options?: OriginalQueryOptions[1]) =>
  useGetUserFeatureFlagsApiV1AdminUsersUserUuidFeatureFlagsGet(userId ?? '', {
    query: {
      ...options?.query,
      select: (data) => data.map(mapFeaturesFlags),
      enabled: Boolean(userId),
    },
  });
