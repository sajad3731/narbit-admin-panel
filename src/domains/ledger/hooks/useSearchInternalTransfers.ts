import { useLedgerSearchInternalTransfers } from '@/api/generated/api';

import {
  mapInternalTransfer,
  mapSearchInternalTransfersInput,
  type MappedSearchInternalTransfersInput,
} from '../mappers/search-internal-transfers.mapper';

type OriginalQueryOptions = Parameters<typeof useLedgerSearchInternalTransfers>;

export const useSearchInternalTransfers = (
  params?: MappedSearchInternalTransfersInput,
  options?: OriginalQueryOptions[1]
) =>
  useLedgerSearchInternalTransfers(params ? mapSearchInternalTransfersInput(params) : undefined, {
    query: {
      queryKey: ['internal-transfers', params],
      ...options?.query,
      select: ({ items, ...data }) => ({
        ...data,
        rows: items?.map(mapInternalTransfer) ?? [],
      }),
    },
  });
