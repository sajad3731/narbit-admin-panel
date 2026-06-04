import { useSearchPriceProvidersApiV1AdminPriceProvidersGet } from 'src/api/generated/api';

import { mapSearchProviders } from '../mappers/search-providers.mapper';

type OriginalQueryOptions = Parameters<typeof useSearchPriceProvidersApiV1AdminPriceProvidersGet>;

export const useSearchProviders = (options?: OriginalQueryOptions[0]) =>
  useSearchPriceProvidersApiV1AdminPriceProvidersGet({
    query: {
      queryKey: ['providers'],
      ...options?.query,
      select: (data) => data?.map(mapSearchProviders) ?? [],
    },
  });
