import { useListPriceProvidersApiV1AdminPriceProvidersGet } from 'src/api/generated/api';

import { mapListOfProviders } from '../mappers/list-of-providers.mapper';

type OriginalQueryOptions = Parameters<typeof useListPriceProvidersApiV1AdminPriceProvidersGet>;

export const useListOfProviders = (options?: OriginalQueryOptions[0]) =>
  useListPriceProvidersApiV1AdminPriceProvidersGet({
    query: {
      queryKey: ['providers'],
      ...options?.query,
      select: (data) => data?.map(mapListOfProviders) ?? [],
    },
  });
