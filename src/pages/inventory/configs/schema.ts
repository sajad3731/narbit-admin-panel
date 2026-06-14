import * as z from 'zod';

import { getSchemaUtils } from 'src/components/hook-form';
import { InventoryEnforcementMode } from 'src/types/inventory-movement.types';

import { CurrencyType } from 'src/api/generated/api';
import { type TranslateFn } from 'src/types/schema.types';

export const getConfigCreateSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    providerName: z.string({ error: t('field-required') }).min(1, { error: t('field-required') }),
    currencyType: schemaUtils.enum(CurrencyType),
    desiredBalance: z.union([z.string(), z.number()]).refine(
      (v) => {
        const n = typeof v === 'number' ? v : Number(v);
        return Number.isFinite(n) && n >= 0;
      },
      { error: t('must-be-positive-number') }
    ),
    trackMovements: z.boolean(),
    enforcementMode: schemaUtils.enum(InventoryEnforcementMode),
    warnDeviationPercent: z.union([z.string(), z.number(), z.null()]).optional(),
    alertDeviationPercent: z.union([z.string(), z.number(), z.null()]).optional(),
  });
};

export type ConfigCreateFormValues = z.infer<ReturnType<typeof getConfigCreateSchema>>;

export const configCreateDefaults: ConfigCreateFormValues = {
  providerName: '',
  currencyType: '' as any,
  desiredBalance: '',
  trackMovements: false,
  enforcementMode: 'ALERT_ONLY',
  warnDeviationPercent: '',
  alertDeviationPercent: '',
};

export const getConfigUpdateSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    desiredBalance: z.union([z.string(), z.number()]).refine(
      (v) => {
        const n = typeof v === 'number' ? v : Number(v);
        return Number.isFinite(n) && n >= 0;
      },
      { error: t('must-be-positive-number') }
    ),
    trackMovements: z.boolean(),
    enforcementMode: schemaUtils.enum(InventoryEnforcementMode),
    warnDeviationPercent: z.union([z.string(), z.number(), z.null()]).optional(),
    alertDeviationPercent: z.union([z.string(), z.number(), z.null()]).optional(),
  });
};

export type ConfigUpdateFormValues = z.infer<ReturnType<typeof getConfigUpdateSchema>>;

export const configUpdateDefaults: ConfigUpdateFormValues = {
  desiredBalance: '',
  trackMovements: false,
  enforcementMode: 'ALERT_ONLY',
  warnDeviationPercent: '',
  alertDeviationPercent: '',
};
