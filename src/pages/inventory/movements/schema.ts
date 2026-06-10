import * as z from 'zod';

import { InventoryMovementType } from 'src/types/inventory-movement.types';
import { getSchemaUtils } from 'src/components/hook-form';
import type { TranslateFn } from 'src/types/schema.types';

export const movementsFiltersSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    providerName: z.string().nullable().optional(),
    currencyType: z.string().nullable().optional(),
    movementType: schemaUtils.enum(InventoryMovementType).nullable().optional(),
    referenceUuid: z.string().nullable().optional(),
    from: z.union([z.string(), z.date()]).nullable().optional(),
    to: z.union([z.string(), z.date()]).nullable().optional(),
  });
};

export type MovementsFiltersValues = z.infer<ReturnType<typeof movementsFiltersSchema>>;

const dayMs = 24 * 60 * 60 * 1000;

export const buildDefaultMovementsFilters = (): MovementsFiltersValues => ({
  providerName: '',
  currencyType: '',
  movementType: '' as any,
  referenceUuid: '',
  from: new Date(Date.now() - 7 * dayMs),
  to: new Date(),
});
