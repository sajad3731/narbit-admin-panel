import { useCryptoSearchDeposits } from '@/api/generated/api';

import { useCurrencies } from '@/domains/currencies/hooks/useCurrencies';

import {
  mapCryptoDeposit,
  mapSearchCryptoDepositsInput,
  type MappedSearchCryptoDepositsInput,
} from '../mappers/search-crypto-deposits.mapper';

type OriginalQueryOptions = Parameters<typeof useCryptoSearchDeposits>;

export const useSearchCryptoDeposits = (
  params?: MappedSearchCryptoDepositsInput,
  options?: OriginalQueryOptions[1]
) => {
  // Amount precision is not on the rows — it comes from the currencies config,
  // read here from the same cached query the rest of the panel uses so the UI
  // layer never has to pass it in.
  const { data: currencies } = useCurrencies();

  return useCryptoSearchDeposits(params ? mapSearchCryptoDepositsInput(params) : undefined, {
    query: {
      queryKey: ['crypto-deposits', params],
      ...options?.query,
      select: ({ items, ...data }) => ({
        ...data,
        rows: items?.map((item) => mapCryptoDeposit(item, currencies?.metaByCode)) ?? [],
      }),
    },
  });
};
