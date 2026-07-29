import { useOtcGetOtcMarketConfig } from '@/api/generated/api';

import { mapSearchMarketConfigs } from '../mappers/search-market-configs.mapper';

export type OriginalQueryOptions = Parameters<typeof useOtcGetOtcMarketConfig>;

export const useMarketConfigs = (
  id?: OriginalQueryOptions[0] | null,
  options?: OriginalQueryOptions[1]
) =>
  useOtcGetOtcMarketConfig(id || '', {
    query: {
      queryKey: ['markets', 'market', id],
      ...options?.query,
      select: (data) => mapSearchMarketConfigs(data),
      enabled: Boolean(id),
    },
  });
