import type { GiftCardDiscountCodeOutputDTOV1 } from '@/api/generated/api';

import Decimal from 'decimal.js';

import { parseApiInstant } from '@/utils/date/tehran-time';

import { DISCOUNT_CODE_LENGTH } from '../constants';

// ----------------------------------------------------------------------

/** The API stores a fraction (`0.2`); admins read and type a percentage (`20`). */
export const rateToPercent = (rate: string | number) => new Decimal(rate).times(100).toString();

export const percentToRate = (percent: string | number) =>
  new Decimal(percent).dividedBy(100).toString();

/** Upper-case, 3 to 32 characters of `A-Z 0-9 _ -`: the backend's own rule. */
export const DISCOUNT_CODE_PATTERN = /^[A-Z0-9_-]{3,32}$/;

export const normalizeDiscountCode = (code: string) => code.trim().toUpperCase();

// ----------------------------------------------------------------------

type Window = Pick<GiftCardDiscountCodeOutputDTOV1, 'started_at' | 'expires_at'>;

/** `expires_at` is the last usable instant, so the code is over once it has passed. */
export const isDiscountExpired = (code: Window, now = Date.now()) =>
  !!code.expires_at && parseApiInstant(code.expires_at) <= now;

export const isDiscountScheduled = (code: Window, now = Date.now()) =>
  !!code.started_at && parseApiInstant(code.started_at) > now;

export type DiscountState = 'DELETED' | 'INACTIVE' | 'EXPIRED' | 'SCHEDULED' | 'ACTIVE';

/**
 * Whether a user could apply the code right now, as one word. The first reason that
 * stops it wins: a deleted code is gone whatever its dates say, and a switched-off one
 * stays off after its window opens.
 */
export const getDiscountState = (
  code: Window & Pick<GiftCardDiscountCodeOutputDTOV1, 'is_deleted' | 'status_type'>,
  now = Date.now()
): DiscountState => {
  if (code.is_deleted) return 'DELETED';
  if (code.status_type !== 'ACTIVE') return 'INACTIVE';
  if (isDiscountExpired(code, now)) return 'EXPIRED';
  if (isDiscountScheduled(code, now)) return 'SCHEDULED';
  return 'ACTIVE';
};

/** Share of the user cap already taken, 0 to 100; null when the code has no cap. */
export const getUserCapProgress = (
  code: Pick<GiftCardDiscountCodeOutputDTOV1, 'used_user_count' | 'max_users'>
) => {
  if (!code.max_users) return null;
  return Math.min(100, Math.round((code.used_user_count / code.max_users) * 100));
};

// ----------------------------------------------------------------------

/** No `0/O`, `1/I/L`: a generated code is read aloud and typed by hand. */
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export const generateDiscountCode = (length = DISCOUNT_CODE_LENGTH) => {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (byte) => CODE_ALPHABET[byte % CODE_ALPHABET.length]).join('');
};

// ----------------------------------------------------------------------

/** The form's field names, as far as a server error can point at one. */
export type DiscountErrorField =
  | 'code'
  | 'discount_percent'
  | 'max_discount_irr'
  | 'min_order_irr'
  | 'max_uses_per_user'
  | 'max_users'
  | 'expires_at'
  | 'user_conditions'
  | 'country_codes'
  | 'gift_card_brand_uuids';

/**
 * Which field(s) each 400/409 belongs under. Where the server names a rule and not a
 * field (an amount, a limit), every candidate is listed and the form marks the ones
 * the admin filled in.
 */
export const DISCOUNT_ERROR_FIELDS: Record<string, DiscountErrorField[]> = {
  GIFT_CARD_DISCOUNT_CODE_ALREADY_EXISTS: ['code'],
  GIFT_CARD_DISCOUNT_CODE_INVALID: ['code'],
  GIFT_CARD_DISCOUNT_CODE_RATE_INVALID: ['discount_percent'],
  GIFT_CARD_DISCOUNT_CODE_AMOUNT_INVALID: ['max_discount_irr', 'min_order_irr'],
  GIFT_CARD_DISCOUNT_CODE_LIMIT_INVALID: ['max_uses_per_user', 'max_users'],
  GIFT_CARD_DISCOUNT_CODE_WINDOW_INVALID: ['expires_at'],
  GIFT_CARD_DISCOUNT_CODE_USER_CONDITION_INVALID: ['user_conditions'],
  GIFT_CARD_DISCOUNT_CODE_COUNTRY_INVALID: ['country_codes'],
  GIFT_CARD_DISCOUNT_CODE_BRAND_INVALID: ['gift_card_brand_uuids'],
};

/** The code no longer takes writes: the form has nothing left to save into. */
export const DISCOUNT_GONE_CODES = new Set([
  'GIFT_CARD_DISCOUNT_CODE_NOT_FOUND',
  'GIFT_CARD_DISCOUNT_CODE_DELETED',
]);

/** Reasons the audience upload gives for a row it could not add. */
export const AUDIENCE_UNRESOLVED_REASONS = [
  'INVALID_UUID',
  'EMPTY_IDENTIFIER',
  'USER_NOT_FOUND',
] as const;
