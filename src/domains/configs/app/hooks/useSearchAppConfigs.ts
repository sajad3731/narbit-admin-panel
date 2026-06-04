import { useSearchAppConfigsApiV1AdminAppConfigsGet } from 'src/api/generated/api';

import {
  mapSearchAppConfigs,
  mapSearchAppConfigsInput,
  type MappedSearchAppConfigsInput,
} from '../mappers/search-app-configs.mapper';

type OriginalQueryOptions = Parameters<typeof useSearchAppConfigsApiV1AdminAppConfigsGet>;

export const useSearchAppConfigs = (
  params?: MappedSearchAppConfigsInput,
  options?: OriginalQueryOptions[1]
) =>
  useSearchAppConfigsApiV1AdminAppConfigsGet(
    params ? mapSearchAppConfigsInput(params) : undefined,
    {
      query: {
        queryKey: ['app-configs', params],
        ...options?.query,
        select: ({ items, ...data }) => ({
          ...data,
          rows: items?.map(mapSearchAppConfigs) ?? [],
        }),
      },
    }
  );
