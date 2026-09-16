import { useOtcSearchOtcProviderInventoryMovements } from '@/api/generated/api';
import { useCurrencies } from '@/domains/currencies/hooks/useCurrencies';

import {
  mapInventoryMovement,
  mapSearchInventoryMovementsInput,
  type MappedSearchInventoryMovementsInput,
} from '../mappers/search-inventory-movements.mapper';

type OriginalQueryOptions = Parameters<typeof useOtcSearchOtcProviderInventoryMovements>;

export const useSearchInventoryMovements = (
  params?: MappedSearchInventoryMovementsInput,
  options?: OriginalQueryOptions[1]
) => {
  const { data: currencies } = useCurrencies();

  return useOtcSearchOtcProviderInventoryMovements(
    params ? mapSearchInventoryMovementsInput(params) : undefined,
    {
      query: {
        queryKey: ['inventory-movements', params],
        ...options?.query,
        select: ({ items, ...data }) => ({
          ...data,
          rows: items.map((row) => mapInventoryMovement(row, currencies?.metaByCode)),
        }),
      },
    }
  );
};
