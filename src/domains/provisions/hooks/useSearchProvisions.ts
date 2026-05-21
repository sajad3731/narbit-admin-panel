import { useSearchMarketProvisionsApiV1AdminPriceProvisionsGet } from 'src/api/generated/api';

import {
  mapSearchProvisions,
  mapSearchProvisionsInput,
  type MappedSearchProvisionsInput,
} from '../mappers/search-provisions.mapper';

type OriginalQueryOptions = Parameters<
  typeof useSearchMarketProvisionsApiV1AdminPriceProvisionsGet
>;

export const useSearchProvisions = (
  params?: MappedSearchProvisionsInput,
  options?: OriginalQueryOptions[1]
) =>
  useSearchMarketProvisionsApiV1AdminPriceProvisionsGet(
    params ? mapSearchProvisionsInput(params) : undefined,
    {
      query: {
        queryKey: ['markets', params],
        ...options?.query,
        select: ({ items, ...data }) => ({
          ...data,
          rows: items?.map(mapSearchProvisions) ?? [],
        }),
      },
    }
  );
