import { useFiatSearchFiatWithdrawals } from '@/api/generated/api';

import {
  mapSearchWithdrawals,
  mapSearchWithdrawalsInput,
  type MappedSearchWithdrawalsInput,
} from '../mappers/search-withdrawals.mapper';

type OriginalQueryOptions = Parameters<typeof useFiatSearchFiatWithdrawals>;

export const useSearchWithdrawals = (
  params?: MappedSearchWithdrawalsInput,
  options?: OriginalQueryOptions[1]
) =>
  useFiatSearchFiatWithdrawals(params ? mapSearchWithdrawalsInput(params) : undefined, {
    query: {
      queryKey: ['withdrawals', params],
      ...options?.query,
      select: ({ items, ...data }) => ({
        ...data,
        rows: items?.map(mapSearchWithdrawals) ?? [],
      }),
    },
  });
