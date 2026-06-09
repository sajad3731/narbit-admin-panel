import type { MappedSearchOtcTradesInput } from '../mappers/search-otc-trades.mapper';

import { useSearchOtcTradesApiV1AdminOtcTradesGet } from 'src/api/generated/api';

import { mapSearchOtcTrades, mapSearchOtcTradesInput } from '../mappers/search-otc-trades.mapper';

type OriginalQueryOptions = Parameters<typeof useSearchOtcTradesApiV1AdminOtcTradesGet>;

export const useUserOtcTrades = (
  params?: MappedSearchOtcTradesInput,
  options?: OriginalQueryOptions[1]
) =>
  useSearchOtcTradesApiV1AdminOtcTradesGet(params ? mapSearchOtcTradesInput(params) : undefined, {
    query: {
      queryKey: ['otc-trades', params],
      ...options?.query,
      select: ({ items, ...data }) => ({ ...data, rows: items?.map(mapSearchOtcTrades) ?? [] }),
      enabled: Boolean(params?.id),
    },
  });
