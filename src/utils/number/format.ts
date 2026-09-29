import type { InputNumberValue } from './types';

import { formatNumberLocale } from '@/locales';

import {
  multiplyDecimalStrings,
  setDecimalPrecision,
  toRawDecimalString,
  trimTrailingZerosDecimal,
} from './raw-decimal';

type Options = Intl.NumberFormatOptions;

const DEFAULT_LOCALE = { code: 'fa-IR', currency: 'IRR' };

function processInput(inputValue: InputNumberValue): number | null {
  if (inputValue == null || Number.isNaN(inputValue)) return null;
  return Number(inputValue);
}

function getFractionDigitsFromString(input: string): number | null {
  const normalized = input.replace(/,/g, '').trim();

  const match = normalized.match(/^-?\d+(\.(\d+))?$/);
  if (!match) return null;

  const frac = match[2];
  if (!frac) return 0;

  const trimmed = frac.replace(/0+$/, '');
  return trimmed.length;
}

// ----------------------------------------------------------------------
// Intl-based formatters

export function fNumber(inputValue: InputNumberValue, options?: Options) {
  const locale = formatNumberLocale() || DEFAULT_LOCALE;

  const inferredMaxFractionDigits =
    typeof inputValue === 'string' ? getFractionDigitsFromString(inputValue) : null;

  const number = processInput(inputValue);
  if (number === null) return '';

  return new Intl.NumberFormat(locale.code, {
    minimumFractionDigits: 0,
    maximumFractionDigits: options?.maximumFractionDigits ?? inferredMaxFractionDigits ?? 2,
    ...options,
  }).format(number);
}

export function fCurrency(inputValue: InputNumberValue, options?: Options) {
  const locale = formatNumberLocale() || DEFAULT_LOCALE;

  const number = processInput(inputValue);
  if (number === null) return '';

  return new Intl.NumberFormat(locale.code, {
    style: 'currency',
    currency: locale.currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
    ...options,
  }).format(number);
}

/**
 * Percent <-> rate. `isRevers` turns a stored rate into the percent the admin
 * reads (`0.007` -> `0.7`); the default direction is the one that goes back out
 * to the API (`0.7` -> `0.007`).
 *
 * Mapper-boundary only: the backend stores rates as fractions while forms and
 * tables work in percent units. Pass `isRevers` on the way in, omit it on the
 * way out. Rendering the «٪» sign is the UI's job — append it at the call site
 * rather than formatting here.
 *
 * Scaled on the string form: `Number(v) * 100` and `/ 100` drift on about a
 * quarter of one-decimal inputs (`0.7 / 100` is `0.006999999999999999`), and
 * this value is written straight into the request body, so the drift would be
 * stored, not just displayed.
 *
 * Every percentage field goes through here, in both directions, with no
 * exceptions: the backend's `1` is 100% and `0.01` is 1%. Nothing is capped —
 * `1.5` is a valid 150%. A nullable field keeps its `null` at the call site
 * (`v == null ? v : percent(v)`), since this returns a string.
 *
 * Anything that isn't a number comes back as `''`. `''` fails the endpoint's
 * pattern check, where a `Number('') === 0` path would have quietly stored a 0%
 * fee instead.
 */
export function percent(
  inputValue: InputNumberValue,
  precision?: number | string,
  isRevers?: boolean
) {
  const scaled = multiplyDecimalStrings(inputValue, isRevers ? '100' : '0.01');
  if (scaled === null) return '';

  return normalizeAndTrimDecimal(scaled, { precision });
}

export function fShortenNumber(inputValue: InputNumberValue, options?: Options) {
  const locale = formatNumberLocale() || DEFAULT_LOCALE;

  const number = processInput(inputValue);
  if (number === null) return '';

  const fm = new Intl.NumberFormat(locale.code, {
    notation: 'compact',
    maximumFractionDigits: 2,
    ...options,
  }).format(number);

  return fm.replace(/[A-Z]/g, (match) => match.toLowerCase());
}

export function fData(inputValue: InputNumberValue) {
  const number = processInput(inputValue);

  // `Math.log` of a non-positive or infinite size lands the index outside
  // `units`, which used to render as "Infinity undefined". This string is shown
  // to the admin (dropzone rejection messages), so it has to degrade readably.
  if (number === null || !Number.isFinite(number) || number <= 0) return '0 bytes';

  const units = ['bytes', 'Kb', 'Mb', 'Gb', 'Tb', 'Pb', 'Eb', 'Zb', 'Yb'];
  const decimal = 2;
  const baseValue = 1024;

  const index = Math.min(Math.floor(Math.log(number) / Math.log(baseValue)), units.length - 1);
  return `${parseFloat((number / baseValue ** index).toFixed(decimal))} ${units[index]}`;
}

// ----------------------------------------------------------------------
// String-based normalization (preserves the input type)

export type NormalizeInput = InputNumberValue;

export interface NormalizeAndTrimDecimalOptions {
  mode?: 'price' | 'integer';
  invalidNumberFallback?: number;
  invalidStringFallback?: string;
  precision?: number | string;
}

export function normalizeAndTrimDecimal<T extends NormalizeInput>(
  value: T,
  opts?: NormalizeAndTrimDecimalOptions
): T;

export function normalizeAndTrimDecimal(
  value: NormalizeInput,
  opts: NormalizeAndTrimDecimalOptions = {}
): NormalizeInput {
  const { mode = 'price', invalidNumberFallback = 0, invalidStringFallback = '', precision } = opts;

  if (value === null) return null;
  if (value === undefined) return undefined;

  if (typeof value === 'number' && !Number.isFinite(value)) return invalidNumberFallback;

  let raw = toRawDecimalString(value, { returnNullOnEmpty: true });

  if (raw == null || raw.trim() === '') {
    return typeof value === 'number' ? invalidNumberFallback : invalidStringFallback;
  }

  // --- اعمال Precision در صورت وجود داشتن (پیش از کارهای نهایی) ---
  if (precision !== undefined) {
    raw = setDecimalPrecision(raw, precision, 'truncate');
  }

  let outStr: string;

  if (mode === 'integer') {
    const m = raw.match(/^\s*([+-]?)(\d+)(?:\.(\d+))?\s*$/);
    if (!m) return typeof value === 'number' ? invalidNumberFallback : invalidStringFallback;

    const sign = m[1] ?? '';
    const intPart = m[2] ?? '0';
    outStr = `${sign}${intPart}`.replace(/^-0$/, '0');
  } else {
    outStr = trimTrailingZerosDecimal(raw);
  }

  if (typeof value === 'number') {
    const n = Number(outStr);
    return Number.isFinite(n) ? n : invalidNumberFallback;
  }

  return outStr;
}

/**
 * جداسازی سه‌رقمی اعداد (هزارگان)
 * - پیش‌فرض: اعشار معنادار حفظ می‌شود و اعشار بی‌معنا حذف می‌شود (با normalizeAndTrimDecimal)
 * - در صورت تعیین decimals: خروجی دقیقاً همان تعداد رقم اعشار را خواهد داشت
 *
 * @param inputValue - عدد یا رشته ورودی
 * @param decimals - اگر تعیین شود، تعداد اعشار خروجی دقیقاً همین مقدار است؛ اگر undefined باشد، اعشار معنی‌دار حفظ می‌شود
 * @param separator - جداکننده هزارگان (پیش‌فرض: ',')
 * @returns رشته فرمت‌شده یا null
 */
export const fThousandSeparator = (
  inputValue: number | string | null | undefined,
  decimals?: number,
  separator: string = ','
): string | null => {
  if (inputValue == null) return null;

  // 1) یک رشته نرمال و قابل پردازش بگیر (بدون کاما، با ارقام لاتین، ...)
  const raw = toRawDecimalString(inputValue, { returnNullOnEmpty: true });
  if (raw == null) return null;

  // 2) اگر decimals مشخص نشده، فقط trim کن (حذف صفرهای بی‌معنا) اما تعداد اعشار را force نکن
  const normalized =
    decimals === undefined
      ? (normalizeAndTrimDecimal(raw, { mode: 'price', invalidStringFallback: '' }) as string)
      : raw;

  if (!normalized || normalized.trim() === '') return null;

  // 3) اگر decimals مشخص شده، عددی‌اش کن و toFixed بزن (force)
  let str: string;
  if (decimals !== undefined) {
    const num = Number(normalized);
    if (!Number.isFinite(num)) return null;
    str = num.toFixed(decimals);
  } else {
    // اگر decimals undefined است، با همان رشته (trim‌شده) کار کن تا اعشار معنادار دست‌نخورده بماند
    str = normalized;
  }

  // 4) جدا کردن sign و integer/fraction
  const m = str.match(/^([+-]?)(\d+)(?:\.(\d+))?$/);
  if (!m) return null;

  const sign = m[1] ?? '';
  const integer = m[2] ?? '0';
  const fraction = m[3]; // ممکن است undefined باشد

  const formattedInteger = integer.replace(/\B(?=(\d{3})+(?!\d))/g, separator);
  return fraction ? `${sign}${formattedInteger}.${fraction}` : `${sign}${formattedInteger}`;
};
