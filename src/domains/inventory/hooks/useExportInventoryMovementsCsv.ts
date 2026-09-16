import type { MappedSearchInventoryMovementsInput } from '../mappers/search-inventory-movements.mapper';

import { useMutation } from '@tanstack/react-query';

import { otcExportInventoryMovementsCsv } from '@/api/generated/api';

import { mapExportInventoryMovementsInput } from '../mappers/search-inventory-movements.mapper';

/** Every movement matching the list's filters as CSV text — not just the page on screen. */
export const useExportInventoryMovementsCsv = () =>
  useMutation({
    mutationKey: ['exportInventoryMovementsCsv'],
    mutationFn: async (params: MappedSearchInventoryMovementsInput) =>
      String(
        (await otcExportInventoryMovementsCsv(mapExportInventoryMovementsInput(params))) ?? ''
      ),
  });
