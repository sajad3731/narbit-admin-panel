import { useFiatGetPlatformBankVsWalletBalanceComparison } from '@/api/generated/api';
import { useCurrencies } from '@/domains/currencies/hooks/useCurrencies';

import { mapPlatformBankVsWalletBalanceComparison } from '../mappers/platform-bank-vs-wallet-balance-comparison.mapper';

type OriginalQueryOptions = Parameters<typeof useFiatGetPlatformBankVsWalletBalanceComparison>;

/** What the platform's bank accounts hold against what users' wallets are owed. */
export const usePlatformBankVsWalletBalanceComparison = (options?: OriginalQueryOptions[0]) => {
  const { data: currencies } = useCurrencies();

  return useFiatGetPlatformBankVsWalletBalanceComparison({
    query: {
      // Under the accounts' key prefix, so toggling, editing or refreshing an account refetches it too.
      queryKey: ['platform-bank-accounts', 'balance-comparison'],
      ...options?.query,
      select: (data) =>
        mapPlatformBankVsWalletBalanceComparison(
          data,
          currencies?.metaByCode?.[data.currency_type]
        ),
    },
  });
};
