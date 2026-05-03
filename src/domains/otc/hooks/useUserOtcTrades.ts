import type { MappedUserOtcTradesInput } from '../mappers/user-otc-trades.mapper';

import { useSearchOtcTradesApiV1AdminOtcTradesGet } from 'src/api/generated/api';

import { mapTrades, mapTradesInput } from '../mappers/user-otc-trades.mapper';

type OriginalQueryOptions = Parameters<typeof useSearchOtcTradesApiV1AdminOtcTradesGet>;

export const useUserOtcTrades = (
  params?: MappedUserOtcTradesInput,
  options?: OriginalQueryOptions[1]
) =>
  useSearchOtcTradesApiV1AdminOtcTradesGet(params ? mapTradesInput(params) : undefined, {
    query: {
      ...options?.query,
      select: (data) => ({ ...data, items: data.items?.map(mapTrades) ?? [] }),
    },
  });
