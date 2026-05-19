import { useSearchFiatWithdrawalsApiV1AdminFiatWithdrawalsGet } from 'src/api/generated/api';

import {
  mapSearchWithdrawals,
  mapSearchWithdrawalsInput,
  type MappedSearchWithdrawalsInput,
} from '../mappers/search-withdrawals.mapper';

type OriginalQueryOptions = Parameters<typeof useSearchFiatWithdrawalsApiV1AdminFiatWithdrawalsGet>;

export const useSearchWithdrawals = (
  params?: MappedSearchWithdrawalsInput,
  options?: OriginalQueryOptions[1]
) =>
  useSearchFiatWithdrawalsApiV1AdminFiatWithdrawalsGet(
    params ? mapSearchWithdrawalsInput(params) : undefined,
    {
      query: {
        queryKey: ['withdrawals', params],
        ...options?.query,
        select: ({ items, ...data }) => ({
          ...data,
          rows: items?.map(mapSearchWithdrawals) ?? [],
        }),
      },
    }
  );
