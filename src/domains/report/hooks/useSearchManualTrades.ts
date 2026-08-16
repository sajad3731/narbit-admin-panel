import { useReportSearchManualTrades } from '@/api/generated/api';

import {
  mapManualTrade,
  mapSearchManualTradesInput,
  type MappedSearchManualTradesInput,
} from '../mappers/search-manual-trades.mapper';

type OriginalQueryOptions = Parameters<typeof useReportSearchManualTrades>;

export const useSearchManualTrades = (
  params?: MappedSearchManualTradesInput,
  options?: OriginalQueryOptions[1]
) =>
  useReportSearchManualTrades(params ? mapSearchManualTradesInput(params) : undefined, {
    query: {
      queryKey: ['manual-trades', params],
      ...options?.query,
      select: ({ items, ...data }) => ({
        ...data,
        rows: items?.map(mapManualTrade) ?? [],
      }),
    },
  });
