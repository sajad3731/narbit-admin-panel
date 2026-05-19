import { useSearchFiatDepositsApiV1AdminFiatDepositsGet } from 'src/api/generated/api';

import {
  mapSearchDeposits,
  mapSearchDepositsInput,
  type MappedSearchDepositsInput,
} from '../mappers/search-components.mapper';

type OriginalQueryOptions = Parameters<typeof useSearchFiatDepositsApiV1AdminFiatDepositsGet>;

export const useSearchDeposits = (
  params?: MappedSearchDepositsInput,
  options?: OriginalQueryOptions[1]
) =>
  useSearchFiatDepositsApiV1AdminFiatDepositsGet(
    params ? mapSearchDepositsInput(params) : undefined,
    {
      query: {
        queryKey: ['deposits', params],
        ...options?.query,
        select: ({ items, ...data }) => ({
          ...data,
          rows: items?.map(mapSearchDeposits) ?? [],
        }),
      },
    }
  );
