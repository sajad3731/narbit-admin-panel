import type {
  GiftCardDiscountAudienceType,
  GiftCardDiscountTargetType,
  GiftCardDiscountUserActionType,
  NarbitDomainLibModelsTypesAuthTypesActivationStatusType as CatalogueStatusType,
} from '@/api/generated/api';
import type { TranslateFn } from '@/types/schema.types';

import * as z from 'zod';

import {
  DISCOUNT_CODE_PATTERN,
  normalizeDiscountCode,
} from '@/domains/gift-cards/utils/discount-rules';

// ----------------------------------------------------------------------
// List filters

/** Text ranges, typed digit by digit: debounced apart from the pickers and selects. */
export const DISCOUNT_RANGE_FIELDS = [
  'percent_from',
  'percent_to',
  'max_discount_irr_from',
  'max_discount_irr_to',
  'min_order_irr_from',
  'min_order_irr_to',
  'max_uses_per_user_from',
  'max_uses_per_user_to',
  'max_users_from',
  'max_users_to',
] as const;

export const DISCOUNT_SELECT_FIELDS = [
  'status_types',
  'target_types',
  'audience_types',
  'first_order',
  'country_codes',
  'gift_card_brand_uuids',
  'started_at_from',
  'started_at_to',
  'expires_at_from',
  'expires_at_to',
  'created_at_from',
  'created_at_to',
  'include_deleted',
] as const;

type RangeField = (typeof DISCOUNT_RANGE_FIELDS)[number];

export interface DiscountFiltersValues extends Record<string, unknown>, Record<RangeField, string> {
  code: string;
  status_types: CatalogueStatusType[];
  target_types: GiftCardDiscountTargetType[];
  audience_types: GiftCardDiscountAudienceType[];
  /** '' = both; the API takes a boolean or nothing. */
  first_order: '' | 'yes' | 'no';
  country_codes: string[];
  gift_card_brand_uuids: string[];
  started_at_from: unknown;
  started_at_to: unknown;
  expires_at_from: unknown;
  expires_at_to: unknown;
  created_at_from: unknown;
  created_at_to: unknown;
  include_deleted: boolean;
}

export const discountFiltersDefaults: DiscountFiltersValues = {
  code: '',
  status_types: [],
  target_types: [],
  audience_types: [],
  first_order: '',
  country_codes: [],
  gift_card_brand_uuids: [],
  percent_from: '',
  percent_to: '',
  max_discount_irr_from: '',
  max_discount_irr_to: '',
  min_order_irr_from: '',
  min_order_irr_to: '',
  max_uses_per_user_from: '',
  max_uses_per_user_to: '',
  max_users_from: '',
  max_users_to: '',
  started_at_from: null,
  started_at_to: null,
  expires_at_from: null,
  expires_at_to: null,
  created_at_from: null,
  created_at_to: null,
  // The API's own default: deleted codes stay in the list, dimmed.
  include_deleted: true,
};

// ----------------------------------------------------------------------
// Create / edit form

export interface DiscountConditionValues {
  action_type: GiftCardDiscountUserActionType | '';
  from_at: Date | null;
  to_at: Date | null;
}

export interface DiscountFormValues {
  code: string;
  title: string;
  description: string;
  is_active: boolean;
  /** A percentage as typed (`20`); the API takes the rate (`0.2`). */
  discount_percent: string;
  target_type: GiftCardDiscountTargetType;
  max_discount_irr: string;
  min_order_irr: string;
  /** Picker values: the wall clock the admin typed, read as Tehran time on save. */
  started_at: Date | null;
  expires_at: Date | null;
  is_first_order_only: boolean;
  max_uses_per_user: string;
  max_users: string;
  user_conditions: DiscountConditionValues[];
  country_codes: string[];
  gift_card_brand_uuids: string[];
  audience_type: GiftCardDiscountAudienceType;
}

export const discountFormDefaults: DiscountFormValues = {
  code: '',
  title: '',
  description: '',
  is_active: true,
  discount_percent: '',
  target_type: 'FEE',
  max_discount_irr: '',
  min_order_irr: '',
  started_at: null,
  expires_at: null,
  is_first_order_only: false,
  max_uses_per_user: '',
  max_users: '',
  user_conditions: [],
  country_codes: [],
  gift_card_brand_uuids: [],
  audience_type: 'ALL',
};

export const emptyCondition: DiscountConditionValues = {
  action_type: '',
  from_at: null,
  to_at: null,
};

interface DiscountSchemaOptions {
  /** The code text is fixed after create, so edit does not validate it. */
  isEdit: boolean;
  /** Brands the code still carries that were archived since: the API refuses them. */
  archivedBrandIds?: readonly string[];
}

const isValidDate = (value: unknown): value is Date =>
  value instanceof Date && !Number.isNaN(value.getTime());

/**
 * Mirrors the API's 400 rules so most mistakes are caught before a round trip; the
 * server's own message still lands on the field when it disagrees.
 */
export const getDiscountSchema = (
  t: TranslateFn,
  { isEdit, archivedBrandIds = [] }: DiscountSchemaOptions
) => {
  const required = t('gift-card.validation.required');
  const pickerDate = z.custom<Date | null>(
    (value) => value === null || isValidDate(value),
    t('gift-card.discount.validation.date')
  );
  /** Empty means "no cap"; anything typed must be a positive whole number of rials. */
  const optionalRial = z
    .string()
    .refine(
      (value) => value === '' || (/^\d+$/.test(value) && Number(value) > 0),
      t('gift-card.discount.validation.rial')
    );
  /** Empty means unlimited; the API refuses a limit below 1. */
  const optionalLimit = z
    .string()
    .refine(
      (value) => value === '' || (/^\d+$/.test(value) && Number(value) >= 1),
      t('gift-card.discount.validation.limit')
    );

  return z
    .object({
      code: z.string(),
      title: z.string().trim().min(1, required).max(255, t('gift-card.discount.validation.title')),
      description: z.string().max(1000, t('gift-card.discount.validation.description')),
      is_active: z.boolean(),
      discount_percent: z.string().trim().min(1, required),
      target_type: z.enum(['TOTAL', 'FEE']),
      max_discount_irr: optionalRial,
      min_order_irr: optionalRial,
      started_at: pickerDate,
      expires_at: pickerDate,
      is_first_order_only: z.boolean(),
      max_uses_per_user: optionalLimit,
      max_users: optionalLimit,
      user_conditions: z.array(
        z.object({ action_type: z.string(), from_at: pickerDate, to_at: pickerDate })
      ),
      country_codes: z.array(z.string()),
      gift_card_brand_uuids: z.array(z.string()),
      audience_type: z.enum(['ALL', 'SPECIFIC']),
    })
    .superRefine((values, ctx) => {
      const issue = (path: (string | number)[], message: string) =>
        ctx.addIssue({ code: 'custom', path, message });

      if (!isEdit && !DISCOUNT_CODE_PATTERN.test(normalizeDiscountCode(values.code))) {
        issue(['code'], t('gift-card.discount.validation.code'));
      }

      if (values.discount_percent) {
        const percent = Number(values.discount_percent);
        if (!(percent > 0 && percent <= 100)) {
          issue(['discount_percent'], t('gift-card.discount.validation.percent'));
        } else if (values.target_type === 'TOTAL' && percent >= 100) {
          // A full discount on the whole order would hand the cards out for free.
          issue(['discount_percent'], t('gift-card.discount.validation.percent-total'));
        }
      }

      if (
        isValidDate(values.started_at) &&
        isValidDate(values.expires_at) &&
        values.expires_at.getTime() <= values.started_at.getTime()
      ) {
        issue(['expires_at'], t('gift-card.discount.validation.window'));
      }

      const seen = new Set<string>();
      values.user_conditions.forEach((condition, index) => {
        if (!condition.action_type) {
          issue(['user_conditions', index, 'action_type'], required);
        } else if (seen.has(condition.action_type)) {
          issue(
            ['user_conditions', index, 'action_type'],
            t('gift-card.discount.validation.condition-repeated')
          );
        }
        seen.add(condition.action_type);

        if (
          isValidDate(condition.from_at) &&
          isValidDate(condition.to_at) &&
          condition.to_at.getTime() <= condition.from_at.getTime()
        ) {
          issue(
            ['user_conditions', index, 'to_at'],
            t('gift-card.discount.validation.condition-window')
          );
        }
      });

      if (values.gift_card_brand_uuids.some((id) => archivedBrandIds.includes(id))) {
        issue(['gift_card_brand_uuids'], t('gift-card.discount.validation.archived-brand'));
      }
    });
};
