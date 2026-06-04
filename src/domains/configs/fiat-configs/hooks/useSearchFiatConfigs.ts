import { useSearchFiatConfigsApiV1AdminFiatConfigsGet } from 'src/api/generated/api';

import {
  mapSearchFiatConfigs,
  mapSearchFiatConfigsInput,
  type MappedSearchFiatConfigsInput,
} from '../mappers/search-fiat-configs.mapper';

type OriginalQueryOptions = Parameters<typeof useSearchFiatConfigsApiV1AdminFiatConfigsGet>;

export const useSearchFiatConfigs = (
  params?: MappedSearchFiatConfigsInput,
  options?: OriginalQueryOptions[1]
) =>
  useSearchFiatConfigsApiV1AdminFiatConfigsGet(
    params ? mapSearchFiatConfigsInput(params) : undefined,
    {
      query: {
        queryKey: ['fiat-configs', params],
        ...options?.query,
        select: ({ items, ...data }) => ({
          ...data,
          rows: items?.map(mapSearchFiatConfigs) ?? [],
        }),
      },
    }
  );
