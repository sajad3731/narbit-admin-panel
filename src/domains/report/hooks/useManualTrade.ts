import { useReportGetManualTrade } from '@/api/generated/api';

import { mapManualTrade } from '../mappers/search-manual-trades.mapper';

export type OriginalQueryOptions = Parameters<typeof useReportGetManualTrade>;

export const useManualTrade = (
  id?: OriginalQueryOptions[0] | null,
  options?: OriginalQueryOptions[1]
) =>
  useReportGetManualTrade(id || '', {
    query: {
      queryKey: ['manual-trades', 'manual-trade', id],
      ...options?.query,
      select: mapManualTrade,
      enabled: Boolean(id),
    },
  });
