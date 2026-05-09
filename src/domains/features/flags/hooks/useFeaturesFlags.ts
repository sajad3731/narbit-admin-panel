import { useGetFeatureFlagsByFeatureApiV1AdminFeaturesFeatureUuidFlagsGet } from 'src/api/generated/api';

import { mapFeaturesFlags } from '../mappers/features-flags.mapper';

type OriginalQueryOptions = Parameters<
  typeof useGetFeatureFlagsByFeatureApiV1AdminFeaturesFeatureUuidFlagsGet
>;

export const useFeaturesFlags = (id?: string, options?: OriginalQueryOptions[1]) =>
  useGetFeatureFlagsByFeatureApiV1AdminFeaturesFeatureUuidFlagsGet(id ?? '', {
    query: {
      ...options?.query,
      select: (data) => data.map(mapFeaturesFlags),
      enabled: Boolean(id),
    },
  });
