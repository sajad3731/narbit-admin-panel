import type { MappedSearchOtcTradesInput } from '../mappers/search-otc-trades.mapper';

import { useOtcSearchOtcTrades } from '@/api/generated/api';

import { mapSearchOtcTrades, mapSearchOtcTradesInput } from '../mappers/search-otc-trades.mapper';

type OriginalQueryOptions = Parameters<typeof useOtcSearchOtcTrades>;

export const useUserOtcTrades = (
  params?: MappedSearchOtcTradesInput,
  options?: OriginalQueryOptions[1]
) =>
  useOtcSearchOtcTrades(params ? mapSearchOtcTradesInput(params) : undefined, {
    query: {
      queryKey: ['otc-trades', params],
      ...options?.query,
      select: ({ items, ...data }) => {
        // ! in this section we remove INITIAL items due to business logic.
        // we also have another search trade API that use for showing all trades, regardless of the user,
        // but in this specific hook, we only want to show an specific user trades and in that case,
        // it's ok to remove INITIAL items from the results
        const filteredItems = items.filter(({ status_type }) => status_type !== 'INITIAL');
        const rows = filteredItems?.map(mapSearchOtcTrades) ?? [];
        return { ...data, rows };
      },
      enabled: Boolean(params?.id),
    },
  });
