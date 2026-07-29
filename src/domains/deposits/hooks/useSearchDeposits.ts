import { useFiatSearchFiatDeposits } from '@/api/generated/api';

import {
  mapSearchDeposits,
  mapSearchDepositsInput,
  type MappedSearchDepositsInput,
} from '../mappers/search-deposits.mapper';

type OriginalQueryOptions = Parameters<typeof useFiatSearchFiatDeposits>;

export const useSearchDeposits = (
  params?: MappedSearchDepositsInput,
  options?: OriginalQueryOptions[1]
) =>
  useFiatSearchFiatDeposits(params ? mapSearchDepositsInput(params) : undefined, {
    query: {
      queryKey: ['deposits', params],
      ...options?.query,
      select: ({ items, ...data }) => ({
        ...data,
        rows: items?.map(mapSearchDeposits) ?? [],
      }),
    },
  });
