import { useMarketingSearchManualTransfers } from '@/api/generated/api';

import {
  mapManualTransfer,
  mapSearchManualTransfersInput,
  type MappedSearchManualTransfersInput,
} from '../mappers/search-manual-transfers.mapper';

type OriginalQueryOptions = Parameters<typeof useMarketingSearchManualTransfers>;

export const useSearchManualTransfers = (
  params?: MappedSearchManualTransfersInput,
  options?: OriginalQueryOptions[1]
) =>
  useMarketingSearchManualTransfers(params ? mapSearchManualTransfersInput(params) : undefined, {
    query: {
      queryKey: ['manual-transfers', params],
      ...options?.query,
      select: ({ items, ...data }) => ({
        ...data,
        rows: items?.map(mapManualTransfer) ?? [],
      }),
    },
  });
