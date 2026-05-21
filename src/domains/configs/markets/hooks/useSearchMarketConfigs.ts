import { useSearchOtcMarketConfigsApiV1AdminOtcMarketConfigsGet } from 'src/api/generated/api';

import {
  mapSearchMarketConfigs,
  mapSearchMarketConfigsInput,
  type MappedSearchMarketConfigsInput,
} from '../mappers/search-market-configs.mapper';

type OriginalQueryOptions = Parameters<
  typeof useSearchOtcMarketConfigsApiV1AdminOtcMarketConfigsGet
>;

export const useSearchMarketConfigs = (
  params?: MappedSearchMarketConfigsInput,
  options?: OriginalQueryOptions[1]
) =>
  useSearchOtcMarketConfigsApiV1AdminOtcMarketConfigsGet(
    params ? mapSearchMarketConfigsInput(params) : undefined,
    {
      query: {
        queryKey: ['markets', params],
        ...options?.query,
        select: ({ items, ...data }) => ({
          ...data,
          rows: items?.map(mapSearchMarketConfigs) ?? [],
        }),
      },
    }
  );
