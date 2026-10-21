// Persian/Arabic digit normalization helpers shared across the number utilities.

const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'] as const;
const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;

/** Convert Persian/Arabic digits within a string to their English (0-9) equivalents. */
export function toEnglishDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d as (typeof FA_DIGITS)[number])))
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d as (typeof AR_DIGITS)[number])));
}

const isPlainObject = (value: unknown): value is Record<string, unknown> => {
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
};

/**
 * `toEnglishDigits` applied to every string inside a request payload.
 * Walks arrays and plain objects; keys are left as-is, and anything else
 * (numbers, booleans, Date, File, Blob, class instances) is returned untouched.
 * Builds new containers — the input is never mutated.
 */
export function deepToEnglishDigits<T>(value: T): T {
  if (typeof value === 'string') return toEnglishDigits(value) as T;
  if (Array.isArray(value)) return value.map(deepToEnglishDigits) as T;
  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, deepToEnglishDigits(item)])
    ) as T;
  }
  return value;
}

/** Convert English (0-9) digits within a string to Persian digits (display only). */
export function toPersianDigits(input: string): string {
  return input.replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

/**
 * Normalize any value to a string with English digits.
 * Non-digit characters are preserved (use a dedicated cleaner to strip them).
 */
export const normalizeDigits = (value: string | number | null | undefined): string => {
  if (value == null) return '';
  return toEnglishDigits(String(value));
};

export const parseNumber = (value: string | number | null | undefined): number | null => {
  const normalized = normalizeDigits(value);
  if (!normalized || normalized.trim() === '') return null;

  const num = Number(normalized);
  return Number.isNaN(num) ? null : num;
};
