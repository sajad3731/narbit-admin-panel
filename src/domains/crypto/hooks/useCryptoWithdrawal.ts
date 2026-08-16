import { useCryptoGetWithdraw } from '@/api/generated/api';

import { useCurrencies } from '@/domains/currencies/hooks/useCurrencies';

import { mapCryptoWithdrawal } from '../mappers/search-crypto-withdrawals.mapper';

export type OriginalQueryOptions = Parameters<typeof useCryptoGetWithdraw>;

export const useCryptoWithdrawal = (
  id?: OriginalQueryOptions[0] | null,
  options?: OriginalQueryOptions[1]
) => {
  // Same currencies config the search hook reads, for the same reason.
  const { data: currencies } = useCurrencies();

  return useCryptoGetWithdraw(id || '', {
    query: {
      queryKey: ['crypto-withdrawals', 'crypto-withdrawal', id],
      ...options?.query,
      select: (data) => mapCryptoWithdrawal(data, currencies?.metaByCode),
      enabled: Boolean(id),
    },
  });
};
