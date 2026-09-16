import type { CurrencyType } from '@/api/generated/api';

import { useOtcGetCurrencyInventoryBalanceComparison } from '@/api/generated/api';
import { useCurrencies } from '@/domains/currencies/hooks/useCurrencies';

import { mapInventoryBalanceComparison } from '../mappers/inventory-balance-comparison.mapper';

type OriginalQueryOptions = Parameters<typeof useOtcGetCurrencyInventoryBalanceComparison>;

/** Current vs. desired balance of one currency, every active provider holding it added up. */
export const useInventoryBalanceComparison = (
  currencyType: CurrencyType,
  options?: OriginalQueryOptions[1]
) => {
  const { data: currencies } = useCurrencies();

  return useOtcGetCurrencyInventoryBalanceComparison(
    { currency_type: currencyType },
    {
      query: {
        queryKey: ['inventory-balance-comparison', currencyType],
        ...options?.query,
        select: (data) =>
          mapInventoryBalanceComparison(data, currencies?.metaByCode?.[data.currency_type]),
      },
    }
  );
};
