import { z } from 'zod';

import {
  CurrencyType,
  StrategyType,
  OTCMarketStatusType,
  ProvisionStatusType,
} from 'src/api/generated/api';

import { optionalField, getSchemaUtils } from 'src/components/hook-form';

type TranslateFn = (key: string) => string;

// ============================= MARKET CONFIGS TABLE ============================= //

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    // search: schemaUtils.string().optional().nullable(),
    baseCurrency: z
      .object({
        can_be_quote_currency: schemaUtils.boolean(),
        code: z.string(),
        english_name: z.string().optional().nullable(),
        logo_url: z.string().optional().nullable(),
        persian_name: z.string().optional().nullable(),
        precision: z.string().optional().nullable(),
      })
      .optional()
      .nullable(),
    status: optionalField(schemaUtils.enum(OTCMarketStatusType)).optional().nullable(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  baseCurrency: null,
  status: '' as any,
};

// ============================= MARKET CONFIG DETAILS ============================= //

export const getDetailsFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    baseCurrency: schemaUtils.enum(CurrencyType),
    quoteCurrency: schemaUtils.enum(CurrencyType),
    strategy: schemaUtils.enum(StrategyType),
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
          baseCurrency: optionalField(schemaUtils.enum(CurrencyType)).optional(),
          quoteCurrency: optionalField(schemaUtils.enum(CurrencyType)).optional(),
          priority: z.number().optional(),
          strategy: optionalField(schemaUtils.enum(StrategyType)).optional(),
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
    baseCurrency: schemaUtils.enum(CurrencyType),
    quoteCurrency: schemaUtils.enum(CurrencyType),
    strategy: schemaUtils.enum(StrategyType),
  });
};

export type CreateConfigFormValues = z.infer<ReturnType<typeof getCreateFormSchema>>;

export const createConfigDefaultValues: CreateConfigFormValues = {
  baseCurrency: null as any,
  quoteCurrency: '' as any,
  strategy: '' as any,
};
