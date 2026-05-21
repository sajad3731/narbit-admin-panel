import { useGetOtcMarketConfigApiV1AdminOtcMarketConfigsOtcMarketConfigUuidGet } from 'src/api/generated/api';

import { mapSearchMarketConfigs } from '../mappers/search-market-configs.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useGetOtcMarketConfigApiV1AdminOtcMarketConfigsOtcMarketConfigUuidGet
>;

export const useMarketConfigs = (
  id?: OriginalQueryOptions[0] | null,
  options?: OriginalQueryOptions[1]
) =>
  useGetOtcMarketConfigApiV1AdminOtcMarketConfigsOtcMarketConfigUuidGet(id || '', {
    query: {
      queryKey: ['markets', 'market', id],
      ...options?.query,
      select: (data) => mapSearchMarketConfigs(data),
      enabled: Boolean(id),
    },
  });
