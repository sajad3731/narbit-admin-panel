import { useContentSearchCoinDescriptions } from '@/api/generated/api';

import {
  mapCoinDescription,
  mapSearchDescriptionsInput,
  type MappedSearchDescriptionsInput,
} from '../mappers/search-descriptions.mapper';

type OriginalQueryOptions = Parameters<typeof useContentSearchCoinDescriptions>;

export const useSearchDescriptions = (
  params?: MappedSearchDescriptionsInput,
  options?: OriginalQueryOptions[1]
) =>
  useContentSearchCoinDescriptions(params ? mapSearchDescriptionsInput(params) : undefined, {
    query: {
      queryKey: ['content-descriptions', params],
      ...options?.query,
      select: ({ items, ...data }) => ({
        ...data,
        rows: items?.map(mapCoinDescription) ?? [],
      }),
    },
  });
