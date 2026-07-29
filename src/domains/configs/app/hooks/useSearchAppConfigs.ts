import { useAdminSearchAppConfigs } from '@/api/generated/api';

import {
  mapSearchAppConfigs,
  mapSearchAppConfigsInput,
  type MappedSearchAppConfigsInput,
} from '../mappers/search-app-configs.mapper';

type OriginalQueryOptions = Parameters<typeof useAdminSearchAppConfigs>;

export const useSearchAppConfigs = (
  params?: MappedSearchAppConfigsInput,
  options?: OriginalQueryOptions[1]
) =>
  useAdminSearchAppConfigs(params ? mapSearchAppConfigsInput(params) : undefined, {
    query: {
      queryKey: ['app-configs', params],
      ...options?.query,
      select: ({ items, ...data }) => ({
        ...data,
        rows: items?.map(mapSearchAppConfigs) ?? [],
      }),
    },
  });
