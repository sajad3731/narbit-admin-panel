import type { DateInput } from '@/utils/date';

import * as z from 'zod';

import { getSchemaUtils } from '@/components/hook-form';

// Imported as values, not types: each is a const object that drives
// `schemaUtils.enum` and the form defaults.
import { OTCProviderInventoryEnforcementMode, TradeSideType } from '@/api/generated/api';
import { type TranslateFn } from '@/types/schema.types';

import { isPlainDecimal, isPositiveDecimal } from './utils';

// ----------------------------------------------------------------------
// Amounts stay the strings they were typed as. A crypto amount carries up to 18
// decimals and would drift through `Number`, so nothing here coerces — the
// mappers convert units on the strings.

export const requiredPositiveDecimal = (t: TranslateFn) =>
  z
    .string()
    .trim()
    .min(1, { error: t('field-required') })
    .refine(isPositiveDecimal, { error: t('must-be-positive-number') });

const optionalPositiveDecimal = (t: TranslateFn) =>
  z
    .string()
    .trim()
    .refine((value) => value === '' || isPositiveDecimal(value), {
      error: t('must-be-positive-number'),
    });

const optionalDecimal = (t: TranslateFn) =>
  z
    .string()
    .trim()
    .refine((value) => value === '' || isPlainDecimal(value), {
      error: t('must-be-positive-number'),
    });

// ----------------------------------------------------------------------
// Topup, withdrawal, correction — the api's movement body, less the pair,
// which comes from the row the dialog was opened from.

export type MovementVariant = 'topup' | 'withdrawal' | 'correction';

export const getMovementSchema = (t: TranslateFn, variant: MovementVariant) =>
  z.object({
    amount: requiredPositiveDecimal(t),
    unit_price: optionalPositiveDecimal(t),
    // A correction books a permanent accounting entry, so it has to say why.
    notes:
      variant === 'correction'
        ? z
            .string()
            .trim()
            .min(1, { error: t('inventory.notes-required') })
        : z.string(),
    // When it happened, for a topup or withdrawal — left empty it is now.
    occurred_at: z.custom<DateInput>().optional(),
  });

export type MovementFormValues = z.input<ReturnType<typeof getMovementSchema>>;

export const movementDefaults: MovementFormValues = {
  amount: '',
  unit_price: '',
  notes: '',
  occurred_at: null,
};

// ----------------------------------------------------------------------
// Record buy or sell — the api's trade fill body, less the currencies: the base
// is the card's, the quote always IRR.

export const getRecordTradeSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    // Picked in the dialog — the card it opens from adds every provider up.
    provider_name: z
      .string()
      .trim()
      .min(1, { error: t('field-required') }),
    side_type: schemaUtils.enum(TradeSideType),
    amount: requiredPositiveDecimal(t),
    unit_price: requiredPositiveDecimal(t),
  });
};

export type RecordTradeFormValues = z.input<ReturnType<typeof getRecordTradeSchema>>;

export const recordTradeDefaults: RecordTradeFormValues = {
  provider_name: '',
  side_type: TradeSideType.BUY,
  amount: '',
  unit_price: '',
};

// ----------------------------------------------------------------------
// Edit config — the api's update body as it is.

export const getConfigSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    desired_balance: z
      .string()
      .trim()
      .min(1, { error: t('field-required') })
      .refine(isPlainDecimal, { error: t('must-be-positive-number') }),
    track_movements: z.boolean(),
    enforcement_mode: schemaUtils.enum(OTCProviderInventoryEnforcementMode),
    // An emptied threshold clears it.
    warn_deviation_percent: optionalDecimal(t),
    alert_deviation_percent: optionalDecimal(t),
  });
};

export type ConfigFormValues = z.input<ReturnType<typeof getConfigSchema>>;

export const configDefaults: ConfigFormValues = {
  desired_balance: '',
  track_movements: false,
  enforcement_mode: OTCProviderInventoryEnforcementMode.ALERT_ONLY,
  warn_deviation_percent: '',
  alert_deviation_percent: '',
};

// ----------------------------------------------------------------------
// Filters — the dates the dashboard's user-flow figures are cut to. Every key is
// the query param's own.

export const dashboardFiltersSchema = z.object({
  date_from: z.custom<DateInput>().optional(),
  date_to: z.custom<DateInput>().optional(),
});

export type DashboardFiltersValues = z.infer<typeof dashboardFiltersSchema>;

export const dashboardFiltersDefaults: DashboardFiltersValues = {
  date_from: null,
  date_to: null,
};
