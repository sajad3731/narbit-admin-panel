import { useUserGetFeatureFlagsByFeature } from '@/api/generated/api';

import { mapFeaturesFlags } from '@/domains/features/flags/mappers/features-flags.mapper';

type OriginalQueryOptions = Parameters<typeof useUserGetFeatureFlagsByFeature>;

export const useFeaturesFlags = (id?: string, options?: OriginalQueryOptions[1]) =>
  useUserGetFeatureFlagsByFeature(id ?? '', {
    query: {
      ...options?.query,
      select: (data) => data.map(mapFeaturesFlags),
      enabled: Boolean(id),
    },
  });
