import type {
  GiftCardCategoryType,
  GiftCardProductOutputDTOV1,
  NarbitDomainLibModelsTypesAuthTypesActivationStatusType as CatalogueStatusType,
} from '@/api/generated/api';
import type { TranslateFn } from '@/types/schema.types';

import Decimal from 'decimal.js';
import * as z from 'zod';

import { DEFAULT_FEE_RATE_PERCENT, DEFAULT_MAX_QUANTITY } from '@/domains/gift-cards/constants';

// ----------------------------------------------------------------------

export interface BrandFiltersValues extends Record<string, unknown> {
  name: string;
  category_types: GiftCardCategoryType[];
  status_types: CatalogueStatusType[];
}

export const brandFiltersDefaults: BrandFiltersValues = {
  name: '',
  category_types: [],
  status_types: [],
};

// ----------------------------------------------------------------------

const required = (t: TranslateFn) => z.string().trim().min(1, t('gift-card.validation.required'));

const position = (t: TranslateFn) =>
  z.coerce
    .number({ error: t('gift-card.validation.number') })
    .int(t('gift-card.validation.number'))
    .min(0, t('gift-card.validation.number'));

const positiveDecimal = (t: TranslateFn) =>
  required(t).refine((value) => Number(value) > 0, t('gift-card.validation.positive'));

export const getBrandSchema = (t: TranslateFn) =>
  z.object({
    name: required(t),
    name_fa: required(t),
    /** Create only: the API derives it from the name when empty and never lets it change. */
    slug: z
      .string()
      .trim()
      .regex(/^$|^[a-z0-9]+(-[a-z0-9]+)*$/, t('gift-card.validation.slug')),
    description_fa: z.string().trim(),
    category_type: required(t),
    logo: z.union([z.instanceof(File), z.string(), z.null()]),
    redemption_instructions_fa: required(t),
    display_position: position(t),
    is_bestseller: z.boolean(),
  });

export type BrandFormValues = z.input<ReturnType<typeof getBrandSchema>>;

export const brandDefaults: BrandFormValues = {
  name: '',
  name_fa: '',
  slug: '',
  description_fa: '',
  category_type: '',
  logo: null,
  redemption_instructions_fa: '',
  display_position: 0,
  is_bestseller: false,
};

// ----------------------------------------------------------------------

export const getProductSchema = (t: TranslateFn) =>
  z.object({
    country_code: required(t).regex(/^[A-Za-z]{2}$/, t('gift-card.validation.country')),
    currency_code: required(t).regex(/^[A-Za-z]{3}$/, t('gift-card.validation.currency')),
    region_warning_fa: z.string(),
    fee_percent: required(t).refine((value) => {
      const percent = Number(value);
      return percent >= 0 && percent < 100;
    }, t('gift-card.validation.percent')),
    display_position: position(t),
  });

export type ProductFormValues = z.input<ReturnType<typeof getProductSchema>>;

export const productDefaults: ProductFormValues = {
  country_code: '',
  currency_code: '',
  region_warning_fa: '',
  fee_percent: DEFAULT_FEE_RATE_PERCENT,
  display_position: 0,
};

/** The form edits a percentage; the API stores a rate (0.025). */
export const feeRateToPercent = (rate: GiftCardProductOutputDTOV1['fee_rate']) =>
  new Decimal(rate).times(100).toString();

export const percentToFeeRate = (percent: string) => new Decimal(percent).dividedBy(100).toString();

// ----------------------------------------------------------------------

export const getDenominationSchema = (t: TranslateFn) =>
  z.object({
    face_value: positiveDecimal(t),
    price_usdt: positiveDecimal(t),
    max_quantity_per_order: z.coerce
      .number({ error: t('gift-card.validation.number') })
      .int(t('gift-card.validation.number'))
      .min(1, t('gift-card.validation.positive')),
    display_position: position(t),
  });

export type DenominationFormValues = z.input<ReturnType<typeof getDenominationSchema>>;

export const denominationDefaults: DenominationFormValues = {
  face_value: '',
  price_usdt: '',
  max_quantity_per_order: DEFAULT_MAX_QUANTITY,
  display_position: 0,
};
