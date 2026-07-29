import { usePriceSearchPriceProviders } from '@/api/generated/api';

import { mapSearchProviders } from '../mappers/search-providers.mapper';

type OriginalQueryOptions = Parameters<typeof usePriceSearchPriceProviders>;

export const useSearchProviders = (options?: OriginalQueryOptions[0]) =>
  usePriceSearchPriceProviders({
    query: {
      queryKey: ['providers'],
      ...options?.query,
      select: (data) => data?.map(mapSearchProviders) ?? [],
    },
  });
