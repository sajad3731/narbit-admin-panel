import { useGetFeatureApiV1AdminFeaturesFeatureUuidGet } from 'src/api/generated/api';

import { mapFeature } from '../mappers/feature.mapper';

type OriginalQueryOptions = Parameters<typeof useGetFeatureApiV1AdminFeaturesFeatureUuidGet>;

export const useFeature = (id?: string | null, options?: OriginalQueryOptions[1]) =>
  useGetFeatureApiV1AdminFeaturesFeatureUuidGet(id ?? '', {
    query: {
      ...options?.query,
      queryKey: ['features', 'feature', id],
      select: (data) => mapFeature(data),
      enabled: Boolean(id),
    },
  });
