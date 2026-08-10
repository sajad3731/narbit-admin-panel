import { useCryptoSearchWithdraws } from '@/api/generated/api';

import { useCurrencies } from '@/domains/currencies/hooks/useCurrencies';

import {
  mapCryptoWithdrawal,
  mapSearchCryptoWithdrawalsInput,
  type MappedSearchCryptoWithdrawalsInput,
} from '../mappers/search-crypto-withdrawals.mapper';

type OriginalQueryOptions = Parameters<typeof useCryptoSearchWithdraws>;

export const useSearchCryptoWithdrawals = (
  params?: MappedSearchCryptoWithdrawalsInput,
  options?: OriginalQueryOptions[1]
) => {
  // Amount precision is not on the rows — it comes from the currencies config,
  // read here from the same cached query the rest of the panel uses so the UI
  // layer never has to pass it in.
  const { data: currencies } = useCurrencies();

  return useCryptoSearchWithdraws(params ? mapSearchCryptoWithdrawalsInput(params) : undefined, {
    query: {
      queryKey: ['crypto-withdrawals', params],
      ...options?.query,
      select: ({ items, ...data }) => ({
        ...data,
        rows: items?.map((item) => mapCryptoWithdrawal(item, currencies?.metaByCode)) ?? [],
      }),
    },
  });
};
