import { useLedgerSearchInternalTransfers } from '@/api/generated/api';

import { useCurrencies } from '@/domains/currencies/hooks/useCurrencies';

import {
  mapInternalTransfer,
  mapSearchInternalTransfersInput,
  type MappedSearchInternalTransfersInput,
} from '../mappers/search-internal-transfers.mapper';

type OriginalQueryOptions = Parameters<typeof useLedgerSearchInternalTransfers>;

export const useSearchInternalTransfers = (
  params?: MappedSearchInternalTransfersInput,
  options?: OriginalQueryOptions[1]
) => {
  // The rows name their currency's logo by path; the full URL is on the same
  // cached currencies query the rest of the page already reads.
  const { data: currencies } = useCurrencies();

  return useLedgerSearchInternalTransfers(
    params ? mapSearchInternalTransfersInput(params) : undefined,
    {
      query: {
        queryKey: ['internal-transfers', params],
        ...options?.query,
        select: ({ items, ...data }) => ({
          ...data,
          rows: items?.map((item) => mapInternalTransfer(item, currencies?.metaByCode)) ?? [],
        }),
      },
    }
  );
};
