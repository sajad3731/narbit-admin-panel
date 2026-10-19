import { z } from 'zod';

import { StrategyType, OTCMarketStatusType, ProvisionStatusType } from '@/api/generated/api';

import { optionalField, getSchemaUtils } from '@/components/hook-form';

type TranslateFn = (key: string, options?: Record<string, unknown>) => string;

// ============================= MARKET CONFIGS TABLE ============================= //

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    // search: schemaUtils.string().optional().nullable(),
    baseCurrency: optionalField(schemaUtils.currencyCode()).default(null),
    status: optionalField(schemaUtils.enum(OTCMarketStatusType)).optional().nullable(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  baseCurrency: null,
  status: '' as any,
};

// ============================= MARKET CONFIG DETAILS ============================= //

/**
 * A server-owned strategy the form only carries through; no input edits it. Like
 * `currencyCode`, it is not checked against the generated enum: a value newer
 * than the deployed build has no input to show the error, so submit would fail
 * silently. The backend stays the judge of what is valid.
 */
const carriedStrategy = (t: TranslateFn) =>
  z.custom<StrategyType>((value) => typeof value === 'string' && value !== '', t('field-required'));

export const getDetailsFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    baseCurrency: schemaUtils.currencyCode(),
    quoteCurrency: schemaUtils.currencyCode(),
    strategy: carriedStrategy(t),
    status: optionalField(schemaUtils.enum(OTCMarketStatusType)).default('INACTIVATED_BY_ADMIN'),
    priceTickSize: z.string().min(1, t('field-required')),
    quoteAmountTickSize: z.string().min(1, t('field-required')),
    baseAmountTickSize: z.string().min(1, t('field-required')),
    maxOrderAttemptCount: z.string().min(1, t('field-required')),
    minOrderValue: z.string().min(1, t('field-required')),
    maxOrderValue: z.string().min(1, t('field-required')),
    spreadRate: z.string().min(1, t('field-required')),
    priceValidity: z.string().min(1, t('field-required')),
    displayPosition: z.string().min(1, t('field-required')),
    // Limit orders: left empty on create, the backend applies its own defaults.
    is_limit_order_enabled: z.boolean(),
    limit_order_max_lifetime_days: z
      .string()
      .refine((val) => val === '' || Number(val) > 0, t('must-be-positive-number')),
    limit_trigger_confirm_ticks: z
      .string()
      .refine(
        (val) => val === '' || (Number.isInteger(Number(val)) && +val >= 1 && +val <= 10),
        t('range-between', { min: 1, max: 10 })
      ),
    limit_price_max_distance_pct: z.string(),
    provisions: z
      .array(
        z.object({
          name: z.string(),
          providerId: z.string(),
          provisionId: z.string().optional(),
          baseCurrency: optionalField(schemaUtils.currencyCode()).optional(),
          quoteCurrency: optionalField(schemaUtils.currencyCode()).optional(),
          priority: z.number().optional(),
          strategy: optionalField(carriedStrategy(t)).optional(),
          status: optionalField(schemaUtils.enum(ProvisionStatusType)),
          coefficient: z.string().optional(),
        })
      )
      .min(1, t('field-required')),
  });
};

export type DetailsConfigFormValues = z.infer<ReturnType<typeof getDetailsFormSchema>>;

export const detailsConfigDefaultValues: DetailsConfigFormValues = {
  baseCurrency: '' as any,
  quoteCurrency: '' as any,
  strategy: '' as any,
  status: 'INACTIVATED_BY_ADMIN',
  priceTickSize: '',
  quoteAmountTickSize: '',
  baseAmountTickSize: '',
  maxOrderAttemptCount: '',
  minOrderValue: '',
  maxOrderValue: '',
  spreadRate: '',
  priceValidity: '',
  displayPosition: '',
  is_limit_order_enabled: false,
  limit_order_max_lifetime_days: '',
  limit_trigger_confirm_ticks: '',
  limit_price_max_distance_pct: '',
  provisions: [],
};

// ============================= CREATE MARKET CONFIG MODAL ============================= //

export const getCreateFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    baseCurrency: optionalField(schemaUtils.currencyCode()).default(null),
    quoteCurrency: optionalField(schemaUtils.currencyCode()).default(null),
    strategy: schemaUtils.enum(StrategyType),
  });
};

export type CreateConfigFormValues = z.infer<ReturnType<typeof getCreateFormSchema>>;

export const createConfigDefaultValues: CreateConfigFormValues = {
  baseCurrency: null,
  quoteCurrency: null,
  strategy: '' as any,
};
