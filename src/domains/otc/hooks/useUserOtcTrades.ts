import { useSearchOtcTradesApiV1AdminOtcTradesGet } from 'src/api/generated/api';

import { mapTrades } from '../mappers/user-otc-trades.mapper';

type OriginalQueryOptions = Parameters<typeof useSearchOtcTradesApiV1AdminOtcTradesGet>;

export const useUserOtcTrades = (
  params?: OriginalQueryOptions[0],
  options?: OriginalQueryOptions[1]
) =>
  useSearchOtcTradesApiV1AdminOtcTradesGet(params, {
    query: {
      ...options?.query,
      select: (data) => ({ ...data, items: data.items?.map(mapTrades) ?? [] }),
    },
  });

export type UserOtcTradesRow = NonNullable<
  ReturnType<typeof useUserOtcTrades>['data']
>['items'][number];
