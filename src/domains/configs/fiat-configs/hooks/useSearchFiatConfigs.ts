import { useFiatSearchFiatConfigs } from '@/api/generated/api';

import {
  mapSearchFiatConfigs,
  mapSearchFiatConfigsInput,
  type MappedSearchFiatConfigsInput,
} from '../mappers/search-fiat-configs.mapper';

type OriginalQueryOptions = Parameters<typeof useFiatSearchFiatConfigs>;

export const useSearchFiatConfigs = (
  params?: MappedSearchFiatConfigsInput,
  options?: OriginalQueryOptions[1]
) =>
  useFiatSearchFiatConfigs(params ? mapSearchFiatConfigsInput(params) : undefined, {
    query: {
      queryKey: ['fiat-configs', params],
      ...options?.query,
      select: ({ items, ...data }) => ({
        ...data,
        rows: items?.map(mapSearchFiatConfigs) ?? [],
      }),
    },
  });
