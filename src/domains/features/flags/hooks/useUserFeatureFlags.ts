import { useUserGetUserFeatureFlags } from '@/api/generated/api';

import { mapFeaturesFlags } from '@/domains/features/flags/mappers/features-flags.mapper';

type OriginalQueryOptions = Parameters<typeof useUserGetUserFeatureFlags>;

export const useUserFeatureFlags = (userId?: string, options?: OriginalQueryOptions[1]) =>
  useUserGetUserFeatureFlags(userId ?? '', {
    query: {
      ...options?.query,
      select: (data) => data.map(mapFeaturesFlags),
      enabled: Boolean(userId),
    },
  });
