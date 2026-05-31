import { formatNumberLocale } from 'src/locales';

import { toRawDecimalString } from './decimal-api';

export type InputNumberValue = string | number | null | undefined;
type Options = Intl.NumberFormatOptions;

const DEFAULT_LOCALE = { code: 'fa-IR', currency: 'IRR' };

function processInput(inputValue: InputNumberValue): number | null {
  if (inputValue == null || Number.isNaN(inputValue)) return null;
  return Number(inputValue);
}

// -----------------------------

function getFractionDigitsFromString(input: string): number | null {
  const normalized = input.replace(/,/g, '').trim();

  const match = normalized.match(/^-?\d+(\.(\d+))?$/);
  if (!match) return null;

  const frac = match[2];
  if (!frac) return 0;

  const trimmed = frac.replace(/0+$/, '');
  return trimmed.length;
}

// -----------------------------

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

export function fPercent(inputValue: InputNumberValue, options?: Options) {
  const locale = formatNumberLocale() || DEFAULT_LOCALE;

  const number = processInput(inputValue);
  if (number === null) return '';

  return new Intl.NumberFormat(locale.code, {
    style: 'percent',
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
    ...options,
  }).format(number / 100);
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

// -----------------------------
// Digits normalize

const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'] as const;
const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;

export const normalizeDigits = (value: string | number | null | undefined): string => {
  if (value == null) return '';

  let str = String(value);

  persianDigits.forEach((persian, index) => {
    str = str.replace(new RegExp(persian, 'g'), String(index));
  });

  arabicDigits.forEach((arabic, index) => {
    str = str.replace(new RegExp(arabic, 'g'), String(index));
  });

  return str;
};

export const parseNumber = (value: string | number | null | undefined): number | null => {
  const normalized = normalizeDigits(value);
  if (!normalized || normalized.trim() === '') return null;

  const num = Number(normalized);
  return Number.isNaN(num) ? null : num;
};

// -----------------------------
// Phone helpers (dedup)

const IRAN_PHONE_LENGTH = 10;
const IRAN_PHONE_WITH_ZERO_LENGTH = 11;

function normalizeIranMobileToNationalDigits(phone: string): string {
  // خروجی: دقیقاً ۱۰ رقم، بدون 0 و بدون 98 و بدون +98
  let cleaned = normalizeDigits(phone.trim()).replace(/\s+/g, '');

  if (cleaned.startsWith('+98')) cleaned = cleaned.slice(3);
  else if (cleaned.startsWith('98')) cleaned = cleaned.slice(2);
  else if (cleaned.startsWith('0')) cleaned = cleaned.slice(1);

  if (cleaned.length !== IRAN_PHONE_LENGTH) {
    throw new Error(
      `Invalid phone number: ${phone}. Expected ${IRAN_PHONE_LENGTH} digits after country code, got ${cleaned.length}.`
    );
  }
  if (!cleaned.startsWith('9')) {
    throw new Error(`Invalid Iranian mobile number: ${phone}. Mobile numbers should start with 9.`);
  }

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

export const removePhoneCountryPrefix = (phone: string | null | undefined): string => {
  if (!phone) return '-';

  const cleaned = normalizeDigits(phone.trim()).replace(/\s+/g, '');

  // اگر از قبل فرمت 0xxxxxxxxxx بود، validate و همان را برگردان
  if (cleaned.startsWith('0')) {
    if (cleaned.length !== IRAN_PHONE_WITH_ZERO_LENGTH) {
      throw new Error(
        `Invalid phone number: ${phone}. Expected ${IRAN_PHONE_WITH_ZERO_LENGTH} digits with leading 0, got ${cleaned.length}.`
      );
    }
    if (!cleaned.startsWith('09')) {
      throw new Error(
        `Invalid Iranian mobile number: ${phone}. Mobile numbers should start with 09.`
      );
    }
    return cleaned;
  }

  // در غیر این صورت هرچی بود به ۱۰ رقم تبدیل کن و بعد 0 اضافه کن
  const national = normalizeIranMobileToNationalDigits(phone);
  return `0${national}`;
};

// -----------------------------
// Decimal trim

/**
 * حذف صفرهای بی‌اثر انتهای اعشار بدون تغییر مقدار
 * "0.010000" -> "0.01"
 * "12.000"   -> "12"
 * "0.0000"   -> "0"
 * "-10.5000" -> "-10.5"
 */
export function trimTrailingZerosDecimal(input: string | null | undefined): string {
  if (input == null) return '';
  const s = String(input).trim();
  if (s === '') return '';
  if (!s.includes('.')) return s;

  const noZeros = s.replace(/(\.\d*?)0+$/, '$1');
  const noDot = noZeros.replace(/\.$/, '');
  return noDot === '-0' ? '0' : noDot;
}

// ---------- overloads (تضمین نوع خروجی = نوع ورودی) ----------
export type NormalizeInput = string | number | null | undefined;

export interface NormalizeAndTrimDecimalOptions {
  mode?: 'price' | 'integer';
  invalidNumberFallback?: number;
  invalidStringFallback?: string;
}

export function normalizeAndTrimDecimal<T extends NormalizeInput>(
  value: T,
  opts?: NormalizeAndTrimDecimalOptions
): T;

// implementation
export function normalizeAndTrimDecimal(
  value: NormalizeInput,
  opts: NormalizeAndTrimDecimalOptions = {}
): NormalizeInput {
  const { mode = 'price', invalidNumberFallback = 0, invalidStringFallback = '' } = opts;

  if (value === null) return null;
  if (value === undefined) return undefined;

  if (typeof value === 'number' && !Number.isFinite(value)) return invalidNumberFallback;

  const raw = toRawDecimalString(value, { returnNullOnEmpty: true });

  if (raw == null || raw.trim() === '') {
    return typeof value === 'number' ? invalidNumberFallback : invalidStringFallback;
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
