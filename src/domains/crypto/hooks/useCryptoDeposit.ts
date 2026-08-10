import { useCryptoGetDeposit } from '@/api/generated/api';

import { useCurrencies } from '@/domains/currencies/hooks/useCurrencies';

import { mapCryptoDeposit } from '../mappers/search-crypto-deposits.mapper';

export type OriginalQueryOptions = Parameters<typeof useCryptoGetDeposit>;

export const useCryptoDeposit = (
  id?: OriginalQueryOptions[0] | null,
  options?: OriginalQueryOptions[1]
) => {
  // Same currencies config the search hook reads, for the same reason.
  const { data: currencies } = useCurrencies();

  return useCryptoGetDeposit(id || '', {
    query: {
      queryKey: ['crypto-deposits', 'crypto-deposit', id],
      ...options?.query,
      select: (data) => mapCryptoDeposit(data, currencies?.metaByCode),
      enabled: Boolean(id),
    },
  });
};
