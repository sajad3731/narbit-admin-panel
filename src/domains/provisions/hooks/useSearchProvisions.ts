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
) => {
  const mappedParams = params ? mapSearchProvisionsInput(params) : undefined;

  return useSearchMarketProvisionsApiV1AdminPriceProvisionsGet(mappedParams, {
    query: {
      // Include the params in the key so different currency pairs do not share a
      // single cache entry (which served stale data across pages). The ['provisions']
      // prefix is preserved so existing invalidateQueries({ queryKey: ['provisions'] })
      // calls still match.
      queryKey: ['provisions', mappedParams],
      ...options?.query,
      select: ({ items, ...data }) => ({
        ...data,
        rows: items?.map(mapSearchProvisions) ?? [],
      }),
    },
  });
};
