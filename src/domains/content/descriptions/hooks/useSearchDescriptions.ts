import { useSearchCoinDescriptionsApiV1AdminContentDescriptionsGet } from 'src/api/generated/api';

import {
  mapCoinDescription,
  mapSearchDescriptionsInput,
  type MappedSearchDescriptionsInput,
} from '../mappers/search-descriptions.mapper';

type OriginalQueryOptions = Parameters<
  typeof useSearchCoinDescriptionsApiV1AdminContentDescriptionsGet
>;

export const useSearchDescriptions = (
  params?: MappedSearchDescriptionsInput,
  options?: OriginalQueryOptions[1]
) =>
  useSearchCoinDescriptionsApiV1AdminContentDescriptionsGet(
    params ? mapSearchDescriptionsInput(params) : undefined,
    {
      query: {
        queryKey: ['content-descriptions', params],
        ...options?.query,
        select: ({ items, ...data }) => ({
          ...data,
          rows: items?.map(mapCoinDescription) ?? [],
        }),
      },
    }
  );
