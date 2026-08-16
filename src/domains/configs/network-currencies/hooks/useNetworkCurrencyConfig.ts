import { useCryptoGetNetworkCurrencyConfig } from '@/api/generated/api';

import { mapNetworkCurrencyConfig } from '../mappers/search-network-currency-configs.mapper';

export type OriginalQueryOptions = Parameters<typeof useCryptoGetNetworkCurrencyConfig>;

export const useNetworkCurrencyConfig = (
  id?: OriginalQueryOptions[0] | null,
  options?: OriginalQueryOptions[1]
) =>
  useCryptoGetNetworkCurrencyConfig(id || '', {
    query: {
      queryKey: ['network-currency-configs', 'network-currency-config', id],
      ...options?.query,
      select: (data) => mapNetworkCurrencyConfig(data),
      enabled: Boolean(id),
    },
  });
