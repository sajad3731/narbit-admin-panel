import * as z from 'zod';

import { CurrencyType } from 'src/api/generated/api';
import { getSchemaUtils } from 'src/components/hook-form';
import { type TranslateFn } from 'src/types/schema.types';

export type MovementVariant = 'topup' | 'withdrawal' | 'correction' | 'initial-seed';

export const getMovementFormSchema = (t: TranslateFn, variant: MovementVariant) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    providerName: z.string({ error: t('field-required') }).min(1, { error: t('field-required') }),
    currencyType: schemaUtils.enum(CurrencyType),
    amount: z.union([z.string(), z.number()]).refine(
      (val) => {
        if (val === '' || val === null || val === undefined) return false;
        const numeric = typeof val === 'number' ? val : Number(val);
        return Number.isFinite(numeric) && numeric > 0;
      },
      { error: t('must-be-positive-number') }
    ),
    unitPrice: z
      .union([z.string(), z.number(), z.null()])
      .optional()
      .refine(
        (val) => {
          if (val === '' || val === null || val === undefined) return true;
          const numeric = typeof val === 'number' ? val : Number(val);
          return Number.isFinite(numeric) && numeric > 0;
        },
        { error: t('must-be-positive-number') }
      ),
    notes:
      variant === 'correction'
        ? z
            .string({ error: t('inventory.notes-required') })
            .min(1, { error: t('inventory.notes-required') })
        : z.string().nullable().optional(),
  });
};

export type MovementFormValues = z.infer<ReturnType<typeof getMovementFormSchema>>;

export const movementDefaults: MovementFormValues = {
  providerName: '',
  currencyType: '' as any,
  amount: '',
  unitPrice: '',
  notes: '',
};
