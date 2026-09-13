import type { CurrencyType } from '@/api/generated/api';

import { useLedgerGetTotalUserWalletBalance } from '@/api/generated/api';
import { useCurrencies } from '@/domains/currencies/hooks/useCurrencies';

import { mapTotalUserWalletBalance } from '../mappers/total-user-wallet-balance.mapper';

type OriginalQueryOptions = Parameters<typeof useLedgerGetTotalUserWalletBalance>;

export const useTotalUserWalletBalance = (
  currencyType: CurrencyType,
  options?: OriginalQueryOptions[1]
) => {
  const { data: currencies } = useCurrencies();
  return useLedgerGetTotalUserWalletBalance(
    { currency_type: currencyType },
    {
      query: {
        queryKey: ['ledger-total-user-wallet-balance', currencyType],
        ...options?.query,
        select: (data) =>
          mapTotalUserWalletBalance(data, currencies?.metaByCode?.[data.currency_type]),
      },
    }
  );
};
