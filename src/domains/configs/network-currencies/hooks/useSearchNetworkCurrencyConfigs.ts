import { useCryptoSearchNetworkCurrencyConfigs } from '@/api/generated/api';

import {
  groupConfigsByCurrency,
  mapNetworkCurrencyConfig,
  mapSearchNetworkCurrencyConfigsInput,
  summarizeNetworks,
  type MappedSearchNetworkCurrencyConfigsInput,
} from '../mappers/search-network-currency-configs.mapper';

type OriginalQueryOptions = Parameters<typeof useCryptoSearchNetworkCurrencyConfigs>;

export const useSearchNetworkCurrencyConfigs = (
  params?: MappedSearchNetworkCurrencyConfigsInput,
  options?: OriginalQueryOptions[1]
) =>
  useCryptoSearchNetworkCurrencyConfigs(
    params ? mapSearchNetworkCurrencyConfigsInput(params) : undefined,
    {
      query: {
        queryKey: ['network-currency-configs', params],
        ...options?.query,
        select: ({ items, ...data }) => {
          const rows = items?.map(mapNetworkCurrencyConfig) ?? [];

          return {
            ...data,
            rows,
            // The table lists currencies, not raw configs, and the side panel
            // lists the chains they live on — both are derived from the same
            // page of results so they can never drift apart.
            groups: groupConfigsByCurrency(rows),
            networks: summarizeNetworks(rows),
          };
        },
      },
    }
  );
