import type { MappedNetworkCurrencyConfig } from '../mappers/search-network-currency-configs.mapper';

import { useMemo } from 'react';

import { useSearchNetworkCurrencyConfigs } from './useSearchNetworkCurrencyConfigs';

/**
 * The largest page the endpoint serves. There is one config per (currency,
 * network) pair, so a single page holds all of them with room to spare.
 */
const PAGE_SIZE = 100;

/**
 * Crypto deposits and withdrawals carry a network config uuid, never the
 * network's name. A table would otherwise fetch one config per row — the whole
 * list is read once instead, from the same cached query the configs page uses,
 * and indexed by uuid here.
 */
export const useNetworkCurrencyConfigsById = () => {
  const { data } = useSearchNetworkCurrencyConfigs({ page: 0, rowsPerPage: PAGE_SIZE });

  return useMemo(
    () =>
      (data?.rows ?? []).reduce<Record<string, MappedNetworkCurrencyConfig>>((acc, config) => {
        acc[config.network_currency_config_uuid] = config;
        return acc;
      }, {}),
    [data?.rows]
  );
};
