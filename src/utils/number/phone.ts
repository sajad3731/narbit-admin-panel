import { normalizeDigits } from './digits';

// Iranian mobile number helpers.

const IRAN_PHONE_LENGTH = 10;
const IRAN_PHONE_WITH_ZERO_LENGTH = 11;

function normalizeIranMobileToNationalDigits(phone: string): string | null {
  // خروجی: دقیقاً ۱۰ رقم، بدون 0 و بدون 98 و بدون +98
  // اگر شماره معتبر نبود null برمی‌گرداند (نه throw) — تصمیم‌گیری با فراخواننده است.
  let cleaned = normalizeDigits(phone.trim()).replace(/\s+/g, '');

  if (cleaned.startsWith('+98')) cleaned = cleaned.slice(3);
  else if (cleaned.startsWith('98')) cleaned = cleaned.slice(2);
  else if (cleaned.startsWith('0')) cleaned = cleaned.slice(1);

  if (cleaned.length !== IRAN_PHONE_LENGTH) return null;
  if (!cleaned.startsWith('9')) return null;

  return cleaned;
}

export const addPhoneCountryPrefix = (phone: string | null | undefined): string | null => {
  if (!phone) return null;

  // Used for search filters, where the input can be a partial phone number while
  // the user is still typing. Strip the local prefix and prepend +98 to whatever
  // digits remain, without enforcing the full 10-digit rule (which would throw).
  let cleaned = normalizeDigits(phone.trim()).replace(/\s+/g, '');

  if (cleaned.startsWith('+98')) cleaned = cleaned.slice(3);
  else if (cleaned.startsWith('98')) cleaned = cleaned.slice(2);
  else if (cleaned.startsWith('0')) cleaned = cleaned.slice(1);

  if (!cleaned) return null;

  return `+98${cleaned}`;
};

/**
 * Formats an incoming phone number for display (`+989…` / `989…` → `09…`).
 *
 * This runs inside react-query `select` callbacks, where a throw would fail the
 * whole query and blank the page. A single malformed number is bad data, not a
 * reason to lose the other rows — so anything that doesn't parse is handed back
 * as-is (normalized digits) and reported through `console.warn`, which keeps the
 * broken value visible to the admin *and* to whoever is debugging it.
 */
export const removePhoneCountryPrefix = (phone: string | null | undefined): string => {
  if (!phone) return '-';

  const cleaned = normalizeDigits(phone.trim()).replace(/\s+/g, '');

  // اگر از قبل فرمت 0xxxxxxxxxx بود، validate و همان را برگردان
  if (cleaned.startsWith('0')) {
    if (cleaned.length === IRAN_PHONE_WITH_ZERO_LENGTH && cleaned.startsWith('09')) {
      return cleaned;
    }

    console.warn(`Invalid Iranian mobile number, displayed unformatted: ${phone}`);
    return cleaned;
  }

  // در غیر این صورت هرچی بود به ۱۰ رقم تبدیل کن و بعد 0 اضافه کن
  const national = normalizeIranMobileToNationalDigits(phone);

  if (!national) {
    console.warn(`Invalid Iranian mobile number, displayed unformatted: ${phone}`);
    return cleaned;
  }

  return `0${national}`;
};

/**
 * A complete Iranian mobile number, in the shape the panel takes it: `09…`.
 *
 * Shared rather than re-declared per call site, because several places have to
 * agree on it — `RHFPhoneUser` uses it to decide when a lookup is worth firing,
 * and the forms around it use the same test to decide when a previously
 * resolved uuid has gone stale. Two copies drifting apart leaves a resolved
 * user attached to a number that no longer matches it.
 */
export const IR_MOBILE_FULL = /^09\d{9}$/;

export const isCompleteIranMobile = (value: unknown): boolean =>
  IR_MOBILE_FULL.test(typeof value === 'string' ? value : '');
