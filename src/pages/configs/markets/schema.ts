import { z } from 'zod';

import {
  CurrencyType,
  StrategyType,
  OTCMarketStatusType,
  ProvisionStatusType,
} from '@/api/generated/api';

import { optionalField, getSchemaUtils } from '@/components/hook-form';

type TranslateFn = (key: string) => string;

// ============================= MARKET CONFIGS TABLE ============================= //

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    // search: schemaUtils.string().optional().nullable(),
    baseCurrency: optionalField(schemaUtils.enum(CurrencyType)).default(null),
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
 * A server-owned code the form only carries through; no input edits it. Checking
 * it against the generated enum would reject any currency or strategy newer than
 * the deployed build, and with no input to show that error, submit would fail
 * silently. The backend stays the judge of what is valid.
 */
const carriedCode = <T extends string>(t: TranslateFn) =>
  z.custom<T>((value) => typeof value === 'string' && value !== '', t('field-required'));

export const getDetailsFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    baseCurrency: carriedCode<CurrencyType>(t),
    quoteCurrency: carriedCode<CurrencyType>(t),
    strategy: carriedCode<StrategyType>(t),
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
    provisions: z
      .array(
        z.object({
          name: z.string(),
          providerId: z.string(),
          provisionId: z.string().optional(),
          baseCurrency: optionalField(carriedCode<CurrencyType>(t)).optional(),
          quoteCurrency: optionalField(carriedCode<CurrencyType>(t)).optional(),
          priority: z.number().optional(),
          strategy: optionalField(carriedCode<StrategyType>(t)).optional(),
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
  provisions: [],
};

// ============================= CREATE MARKET CONFIG MODAL ============================= //

export const getCreateFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    baseCurrency: optionalField(schemaUtils.enum(CurrencyType)).default(null),
    quoteCurrency: optionalField(schemaUtils.enum(CurrencyType)).default(null),
    strategy: schemaUtils.enum(StrategyType),
  });
};

export type CreateConfigFormValues = z.infer<ReturnType<typeof getCreateFormSchema>>;

export const createConfigDefaultValues: CreateConfigFormValues = {
  baseCurrency: null,
  quoteCurrency: null,
  strategy: '' as any,
};
