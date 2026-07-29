import { useFiatGetFiatConfig } from '@/api/generated/api';

import { mapSearchFiatConfigs } from '../mappers/search-fiat-configs.mapper';

export type OriginalQueryOptions = Parameters<typeof useFiatGetFiatConfig>;

export const useFiatConfigs = (
  id?: OriginalQueryOptions[0] | null,
  options?: OriginalQueryOptions[1]
) =>
  useFiatGetFiatConfig(id || '', {
    query: {
      queryKey: ['fiat-configs', 'fiat-config', id],
      ...options?.query,
      select: (data) => mapSearchFiatConfigs(data),
      enabled: Boolean(id),
    },
  });
