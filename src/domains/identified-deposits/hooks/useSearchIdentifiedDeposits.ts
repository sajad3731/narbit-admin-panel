import { useFiatSearchIdentifiedDeposits } from '@/api/generated/api';

import {
  mapIdentifiedDeposit,
  mapSearchIdentifiedDepositsInput,
  type MappedSearchIdentifiedDepositsInput,
} from '../mappers/search-identified-deposits.mapper';

type OriginalQueryOptions = Parameters<typeof useFiatSearchIdentifiedDeposits>;

export const useSearchIdentifiedDeposits = (
  params?: MappedSearchIdentifiedDepositsInput,
  options?: OriginalQueryOptions[1]
) =>
  useFiatSearchIdentifiedDeposits(params ? mapSearchIdentifiedDepositsInput(params) : undefined, {
    query: {
      queryKey: ['identified-deposits', params],
      ...options?.query,
      select: ({ items, ...data }) => ({
        ...data,
        rows: items?.map(mapIdentifiedDeposit) ?? [],
      }),
    },
  });
