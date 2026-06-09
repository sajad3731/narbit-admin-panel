import { useSearchOtcProviderInventoryConfigsApiV1AdminOtcProviderInventoryConfigsGet } from 'src/api/generated/api';

import {
  mapInventoryConfig,
  mapSearchInventoryConfigsInput,
  type MappedSearchInventoryConfigsInput,
} from '../mappers/search-inventory-configs.mapper';

type OriginalQueryOptions = Parameters<
  typeof useSearchOtcProviderInventoryConfigsApiV1AdminOtcProviderInventoryConfigsGet
>;

export const useSearchInventoryConfigs = (
  params?: MappedSearchInventoryConfigsInput,
  options?: OriginalQueryOptions[1]
) =>
  useSearchOtcProviderInventoryConfigsApiV1AdminOtcProviderInventoryConfigsGet(
    params ? mapSearchInventoryConfigsInput(params) : undefined,
    {
      query: {
        queryKey: ['inventory-configs', params],
        ...options?.query,
        select: ({ items, ...rest }) => ({
          ...rest,
          rows: items?.map(mapInventoryConfig) ?? [],
        }),
      },
    }
  );
