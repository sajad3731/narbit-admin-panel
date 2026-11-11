import type {
  CardServiceSearchGiftCardDiscountCodesParams,
  CreateGiftCardDiscountCodeRestInputDTOV1,
  GiftCardDiscountCodeOutputDTOV1,
  GiftCardDiscountUserActionType,
  UpdateGiftCardDiscountCodeRestInputDTOV1,
} from '@/api/generated/api';
import type { DiscountErrorField } from '@/domains/gift-cards/utils/discount-rules';
import type { DiscountFiltersValues, DiscountFormValues } from './schema';

import { getErrorCode } from '@/domains/gift-cards/utils/api-errors';
import {
  DISCOUNT_ERROR_FIELDS,
  normalizeDiscountCode,
  percentToRate,
  rateToPercent,
} from '@/domains/gift-cards/utils/discount-rules';
import { toApiDateTime } from '@/utils/date';
import { fromTehranIso, toTehranIso } from '@/utils/date/tehran-time';

// ----------------------------------------------------------------------

const orNull = (value: string) => (value === '' ? null : value);
const intOrNull = (value: string) => (value === '' ? null : Number(value));
/** `"500000.000000000000000000"` → `"500000"`: rials have no fraction worth editing. */
const wholeOrEmpty = (value: string | null) =>
  value === null ? '' : String(Math.trunc(Number(value)));

/**
 * The PUT is a full replace, so every optional field is sent: an omitted one would be
 * nulled anyway, and saying `null` out loud keeps the body the same for both verbs.
 */
export const toDiscountPayload = (
  values: DiscountFormValues
): UpdateGiftCardDiscountCodeRestInputDTOV1 => ({
  title: values.title.trim(),
  description: orNull(values.description.trim()),
  discount_rate: percentToRate(values.discount_percent),
  target_type: values.target_type,
  max_discount_irr: orNull(values.max_discount_irr),
  min_order_irr: orNull(values.min_order_irr),
  started_at: toTehranIso(values.started_at),
  expires_at: toTehranIso(values.expires_at),
  status_type: values.is_active ? 'ACTIVE' : 'INACTIVE',
  audience_type: values.audience_type,
  is_first_order_only: values.is_first_order_only,
  max_uses_per_user: intOrNull(values.max_uses_per_user),
  max_users: intOrNull(values.max_users),
  user_conditions: values.user_conditions.map((condition) => ({
    action_type: condition.action_type as GiftCardDiscountUserActionType,
    from_at: toTehranIso(condition.from_at),
    to_at: toTehranIso(condition.to_at),
  })),
  country_codes: values.country_codes,
  gift_card_brand_uuids: values.gift_card_brand_uuids,
});

export const toCreateDiscountPayload = (
  values: DiscountFormValues
): CreateGiftCardDiscountCodeRestInputDTOV1 => ({
  ...toDiscountPayload(values),
  code: normalizeDiscountCode(values.code),
});

export const toDiscountFormValues = (
  code: GiftCardDiscountCodeOutputDTOV1
): DiscountFormValues => ({
  code: code.code,
  title: code.title,
  description: code.description ?? '',
  is_active: code.status_type === 'ACTIVE',
  discount_percent: rateToPercent(code.discount_rate),
  target_type: code.target_type,
  max_discount_irr: wholeOrEmpty(code.max_discount_irr),
  min_order_irr: wholeOrEmpty(code.min_order_irr),
  started_at: fromTehranIso(code.started_at),
  expires_at: fromTehranIso(code.expires_at),
  is_first_order_only: code.is_first_order_only,
  max_uses_per_user: code.max_uses_per_user === null ? '' : String(code.max_uses_per_user),
  max_users: code.max_users === null ? '' : String(code.max_users),
  user_conditions: code.user_conditions.map((condition) => ({
    action_type: condition.action_type,
    from_at: fromTehranIso(condition.from_at),
    to_at: fromTehranIso(condition.to_at),
  })),
  country_codes: code.country_codes,
  // Archived brands are kept: the form flags them and asks for their removal.
  gift_card_brand_uuids: code.brands.map((brand) => brand.gift_card_brand_uuid),
  audience_type: code.audience_type,
});

// ----------------------------------------------------------------------

const isFilled = (value: unknown) =>
  Array.isArray(value) ? value.length > 0 : value !== '' && value !== null && value !== undefined;

/**
 * The form fields a refused save belongs under; empty when the error names no field.
 * A rule that covers two fields (an amount, a limit) marks the ones the admin filled,
 * or all of them when none is, so the message is never left without a home.
 */
export const getServerErrorFields = (
  error: unknown,
  values: DiscountFormValues
): DiscountErrorField[] => {
  const fields = DISCOUNT_ERROR_FIELDS[getErrorCode(error) ?? ''] ?? [];
  const filled = fields.filter((field) => isFilled(values[field]));
  return filled.length ? filled : fields;
};

// ----------------------------------------------------------------------

type ListParams = Omit<
  CardServiceSearchGiftCardDiscountCodesParams,
  'page' | 'page_size' | 'sort_field' | 'sort_order'
>;

const numberOrUndefined = (value: unknown) => {
  if (typeof value !== 'string' || value === '') return undefined;
  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
};

const rateOrUndefined = (value: unknown) => {
  const percent = numberOrUndefined(value);
  return percent === undefined ? undefined : percentToRate(percent);
};

const FIRST_ORDER = { yes: true, no: false } as const;

/** Filter form values → the search's query params; empty filters are left out. */
export const toDiscountListParams = (filters: Partial<DiscountFiltersValues>): ListParams => {
  const list = <T>(value: T[] | undefined) => (value?.length ? value : undefined);
  const start = (value: unknown) => toApiDateTime(value as never, 'start') ?? undefined;
  const end = (value: unknown) => toApiDateTime(value as never, 'end') ?? undefined;

  return {
    code: filters.code?.trim() || undefined,
    status_types: list(filters.status_types),
    target_types: list(filters.target_types),
    audience_types: list(filters.audience_types),
    is_first_order_only: filters.first_order ? FIRST_ORDER[filters.first_order] : undefined,
    country_codes: list(filters.country_codes),
    gift_card_brand_uuids: list(filters.gift_card_brand_uuids),
    discount_rate_from: rateOrUndefined(filters.percent_from),
    discount_rate_to: rateOrUndefined(filters.percent_to),
    max_discount_irr_from: numberOrUndefined(filters.max_discount_irr_from),
    max_discount_irr_to: numberOrUndefined(filters.max_discount_irr_to),
    min_order_irr_from: numberOrUndefined(filters.min_order_irr_from),
    min_order_irr_to: numberOrUndefined(filters.min_order_irr_to),
    max_uses_per_user_from: numberOrUndefined(filters.max_uses_per_user_from),
    max_uses_per_user_to: numberOrUndefined(filters.max_uses_per_user_to),
    max_users_from: numberOrUndefined(filters.max_users_from),
    max_users_to: numberOrUndefined(filters.max_users_to),
    started_at_from: start(filters.started_at_from),
    started_at_to: end(filters.started_at_to),
    expires_at_from: start(filters.expires_at_from),
    expires_at_to: end(filters.expires_at_to),
    created_at_from: start(filters.created_at_from),
    created_at_to: end(filters.created_at_to),
    // Sent only when switched off: `true` is the API's default.
    include_deleted: filters.include_deleted === false ? false : undefined,
  };
};
