import { useSearchOtcProviderInventoryMovementsApiV1AdminOtcProviderInventoryMovementsGet } from 'src/api/generated/api';

import {
  mapInventoryMovement,
  mapSearchInventoryMovementsInput,
  type MappedSearchInventoryMovementsInput,
} from '../mappers/search-inventory-movements.mapper';

type OriginalQueryOptions = Parameters<
  typeof useSearchOtcProviderInventoryMovementsApiV1AdminOtcProviderInventoryMovementsGet
>;

export const useSearchInventoryMovements = (
  params?: MappedSearchInventoryMovementsInput,
  options?: OriginalQueryOptions[1]
) =>
  useSearchOtcProviderInventoryMovementsApiV1AdminOtcProviderInventoryMovementsGet(
    params ? mapSearchInventoryMovementsInput(params) : undefined,
    {
      query: {
        queryKey: ['inventory-movements', params],
        ...options?.query,
        select: ({ items, ...rest }) => ({
          ...rest,
          rows: items?.map(mapInventoryMovement) ?? [],
        }),
      },
    }
  );
