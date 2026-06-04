import { useGetOtcTradeApiV1AdminOtcTradesOtcTradeUuidGet } from 'src/api/generated/api';

import { mapTrades } from '../mappers/user-otc-trades.mapper';

type OriginalQueryOptions = Parameters<typeof useGetOtcTradeApiV1AdminOtcTradesOtcTradeUuidGet>;

export const useOtcTrade = (id?: string | null, options?: OriginalQueryOptions[1]) =>
  useGetOtcTradeApiV1AdminOtcTradesOtcTradeUuidGet(id || '', {
    query: {
      ...options?.query,
      select: (data) => mapTrades(data),
      enabled: Boolean(id),
    },
  });
