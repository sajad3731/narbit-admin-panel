import type { MappedInventoryPnlTransactionsInput } from '../mappers/inventory-pnl-transactions.mapper';

import { useOtcGetInventoryPnlTransactions } from '@/api/generated/api';
import { useCurrencies } from '@/domains/currencies/hooks/useCurrencies';

import {
  mapInventoryPnlTransactions,
  mapInventoryPnlTransactionsInput,
} from '../mappers/inventory-pnl-transactions.mapper';

type OriginalQueryOptions = Parameters<typeof useOtcGetInventoryPnlTransactions>;

/**
 * Every topup and withdrawal in a period held against the average price of its
 * side — the whole set at once, the endpoint does not page.
 */
export const useInventoryPnlTransactions = (
  params: MappedInventoryPnlTransactionsInput,
  options?: OriginalQueryOptions[1]
) => {
  const { data: currencies } = useCurrencies();

  return useOtcGetInventoryPnlTransactions(mapInventoryPnlTransactionsInput(params), {
    query: {
      queryKey: ['inventory-pnl-transactions', params],
      ...options?.query,
      select: (data) => mapInventoryPnlTransactions(data, currencies?.metaByCode),
    },
  });
};
