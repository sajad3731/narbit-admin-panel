import { z } from 'zod';

import {
  CurrencyType,
  OTCMarketStatusType,
  NarbitDomainLibModelsTypesOtcTypesStrategyType,
} from 'src/api/generated/api';

import { optionalField, getSchemaUtils } from 'src/components/hook-form';

type TranslateFn = (key: string) => string;

// ============================= MARKET CONFIGS TABLE ============================= //

export const getFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    search: schemaUtils.string().optional().nullable(),
    status: optionalField(schemaUtils.enum(OTCMarketStatusType)).optional().nullable(),
  });
};

export type FormValues = z.infer<ReturnType<typeof getFormSchema>>;

export const defaultValues: FormValues = {
  search: '',
  status: '' as any,
};

// ============================= MARKET CONFIG DETAILS ============================= //

export const getDetailsFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    baseCurrency: schemaUtils.enum(CurrencyType),
    quoteCurrency: schemaUtils.enum(CurrencyType),
    strategy: schemaUtils.enum(NarbitDomainLibModelsTypesOtcTypesStrategyType),
    isActive: schemaUtils.boolean(),
    priceTickSize: z.number().or(z.string()),
    quoteAmountTickSize: z.number().or(z.string()),
    baseAmountTickSize: z.number().or(z.string()),
    maxOrderAttemptCount: z.number(),
    minOrderValue: z.number().or(z.string()),
    maxOrderValue: z.number().or(z.string()),
    // minPrice: z.number().or(z.string()),
    // maxPrice: z.number().or(z.string()),
    spreadRate: z.number().or(z.string()),
    priceValidity: z.number(),
    displayPosition: z.number(),
    provisions: z.array(
      z.object({
        priceProviderId: z.string(),
        baseCurrency: schemaUtils.enum(CurrencyType),
        quoteCurrency: schemaUtils.enum(CurrencyType),
        priority: z.number(),
        strategy: schemaUtils.enum(NarbitDomainLibModelsTypesOtcTypesStrategyType),
        isActive: schemaUtils.boolean(),
        coefficient: z.string().or(z.number()).nullable().optional,
      })
    ),
  });
};

export type DetailsConfigFormValues = z.infer<ReturnType<typeof getDetailsFormSchema>>;

export const detailsConfigDefaultValues: DetailsConfigFormValues = {
  baseCurrency: '' as any,
  quoteCurrency: '' as any,
  strategy: '' as any,
  isActive: true,
  priceTickSize: '',
  quoteAmountTickSize: '',
  baseAmountTickSize: '',
  maxOrderAttemptCount: 0,
  minOrderValue: '',
  maxOrderValue: '',
  // minPrice: '',
  // maxPrice: '',
  spreadRate: '',
  priceValidity: 0,
  displayPosition: 0,
  provisions: [],
};

// ============================= CREATE MARKET CONFIG MODAL ============================= //

export const getCreateFormSchema = (t: TranslateFn) => {
  const schemaUtils = getSchemaUtils(t);

  return z.object({
    baseCurrency: schemaUtils.enum(CurrencyType),
    quoteCurrency: schemaUtils.enum(CurrencyType),
    strategy: schemaUtils.enum(NarbitDomainLibModelsTypesOtcTypesStrategyType),
  });
};

export type CreateConfigFormValues = z.infer<ReturnType<typeof getCreateFormSchema>>;

export const createConfigDefaultValues: CreateConfigFormValues = {
  baseCurrency: '' as any,
  quoteCurrency: '' as any,
  strategy: '' as any,
};
