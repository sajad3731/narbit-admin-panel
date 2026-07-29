import { useUserSearchFeatures } from '@/api/generated/api';

import {
  mapSearchFeatures,
  mapSearchFeaturesInput,
  type MappedSearchFeaturesInput,
} from '@/domains/features/mappers/search-features.mapper';

type OriginalQueryOptions = Parameters<typeof useUserSearchFeatures>;

export const useSearchFeatures = (
  params?: MappedSearchFeaturesInput,
  options?: OriginalQueryOptions[1]
) =>
  useUserSearchFeatures(params ? mapSearchFeaturesInput(params) : undefined, {
    query: {
      ...options?.query,
      queryKey: ['features', params],
      select: ({ items, ...data }) => ({
        ...data,
        rows: items?.map(mapSearchFeatures) ?? [],
      }),
    },
  });
