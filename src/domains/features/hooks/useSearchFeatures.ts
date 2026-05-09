import { useGetAllFeaturesApiV1AdminFeaturesGet } from 'src/api/generated/api';

import {
  mapSearchFeatures,
  mapSearchFeaturesInput,
  type MappedSearchFeaturesInput,
} from '../mappers/search-features.mapper';

type OriginalQueryOptions = Parameters<typeof useGetAllFeaturesApiV1AdminFeaturesGet>;

export const useSearchFeatures = (
  params?: MappedSearchFeaturesInput,
  options?: OriginalQueryOptions[1]
) =>
  useGetAllFeaturesApiV1AdminFeaturesGet(params ? mapSearchFeaturesInput(params) : undefined, {
    query: {
      ...options?.query,
      select: ({ items, ...data }) => ({
        ...data,
        rows: items?.map(mapSearchFeatures) ?? [],
      }),
    },
  });
