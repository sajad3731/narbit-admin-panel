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
 * Unit conversion between a rate and its percentage form (rate ⇄ percent),
 * preserving decimal precision as a string.
 *
 * Mapper-boundary only: the backend stores rates as fractions (`0.025`) while
 * forms and tables work in percent units (`2.5`). Pass `isRevers` on the way in,
 * omit it on the way out. Rendering the «٪» sign is the UI's job — append it at
 * the call site rather than formatting here.
 */
export function percent(
  inputValue: InputNumberValue,
  precision?: number | string,
  isRevers?: boolean
) {
  const number = processInput(inputValue);
  if (number === null) return '';

  // Scale on the string form: `Number(v) * 100` drifts (0.07 → 7.000000000000001).
  // Falls back to the float only for input the string path can't parse, so the
  // empty/invalid cases keep answering '0' as they always have.
  const raw = toRawDecimalString(inputValue);
  const scaled = raw && multiplyDecimalStrings(raw, isRevers ? '100' : '0.01');

  return normalizeAndTrimDecimal(scaled || (isRevers ? number * 100 : number / 100), {
    precision,
  }).toString();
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
  if (number === null || number === 0) return '0 bytes';

  const units = ['bytes', 'Kb', 'Mb', 'Gb', 'Tb', 'Pb', 'Eb', 'Zb', 'Yb'];
  const decimal = 2;
  const baseValue = 1024;

  const index = Math.floor(Math.log(number) / Math.log(baseValue));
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
