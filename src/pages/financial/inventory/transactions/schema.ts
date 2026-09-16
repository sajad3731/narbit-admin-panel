import type { DateInput } from '@/utils/date';

import * as z from 'zod';

import { getSchemaUtils, optionalField } from '@/components/hook-form';

// Imported as values, not types: each is a const object that drives
// `schemaUtils.enum` and the form defaults.
import { TradeSideType } from '@/api/generated/api';
import { type TranslateFn } from '@/types/schema.types';

import { getMovementSchema, movementDefaults, requiredPositiveDecimal } from '../schema';

// ----------------------------------------------------------------------
// Filters — the list toolbar. Every key is the query param's own.

export const getTransactionsFiltersSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    provider_name: optionalField(schemaUtils.string()).nullable(),
    side_type: optionalField(schemaUtils.enum(TradeSideType)),
    date_from: z.custom<DateInput>().optional(),
    date_to: z.custom<DateInput>().optional(),
  });
};

export type TransactionsFiltersValues = z.infer<ReturnType<typeof getTransactionsFiltersSchema>>;

export const transactionsFiltersDefaults: TransactionsFiltersValues = {
  provider_name: '',
  side_type: '' as any,
  date_from: null,
  date_to: null,
};

// ----------------------------------------------------------------------
// Manual transaction — a trade fill against IRR, on a pair picked here.

export const getManualTransactionSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return getMovementSchema(t, 'topup').extend({
    provider_name: z
      .string()
      .trim()
      .min(1, { error: t('field-required') }),
    currency_type: z
      .string()
      .trim()
      .min(1, { error: t('field-required') }),
    side_type: schemaUtils.enum(TradeSideType),
    // A trade fill is booked at its price, so one is required.
    unit_price: requiredPositiveDecimal(t),
  });
};

export type ManualTransactionFormValues = z.input<ReturnType<typeof getManualTransactionSchema>>;

export const manualTransactionDefaults: ManualTransactionFormValues = {
  ...movementDefaults,
  provider_name: '',
  currency_type: '',
  side_type: TradeSideType.BUY,
};
