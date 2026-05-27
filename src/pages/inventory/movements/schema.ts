import * as z from 'zod';

import { INVENTORY_MOVEMENT_TYPES, type InventoryMovementType } from 'src/domains/inventory/types';

export const movementsFiltersSchema = z.object({
  providerName: z.string().nullable().optional(),
  currencyType: z.string().nullable().optional(),
  movementType: z
    .enum(['', ...INVENTORY_MOVEMENT_TYPES] as const)
    .nullable()
    .optional(),
  referenceUuid: z.string().nullable().optional(),
  from: z.union([z.string(), z.date()]).nullable().optional(),
  to: z.union([z.string(), z.date()]).nullable().optional(),
});

export type MovementsFiltersValues = {
  providerName: string;
  currencyType: string;
  movementType: '' | InventoryMovementType;
  referenceUuid: string;
  from: string | Date | null;
  to: string | Date | null;
};

const dayMs = 24 * 60 * 60 * 1000;

export const buildDefaultMovementsFilters = (): MovementsFiltersValues => ({
  providerName: '',
  currencyType: '',
  movementType: '',
  referenceUuid: '',
  from: new Date(Date.now() - 7 * dayMs),
  to: new Date(),
});
