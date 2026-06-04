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
  const national = normalizeIranMobileToNationalDigits(phone);
  return `+98${national}`;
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

type NormalizeTrimMode = 'price' | 'integer';

type NormalizeAndTrimDecimalOptions = {
  mode?: NormalizeTrimMode;
  /**
   * خروجی برای ورودی number نامعتبر (NaN/Infinity یا تبدیل ناموفق)
   * پیش‌فرض: 0
   */
  invalidNumberFallback?: number;
  /**
   * خروجی برای ورودی string نامعتبر/خالی
   * پیش‌فرض: ''
   */
  invalidStringFallback?: string;
};

// ---------- overloads (تضمین نوع خروجی = نوع ورودی) ----------
export function normalizeAndTrimDecimal(value: null, opts?: NormalizeAndTrimDecimalOptions): null;
export function normalizeAndTrimDecimal(
  value: undefined,
  opts?: NormalizeAndTrimDecimalOptions
): undefined;
export function normalizeAndTrimDecimal(
  value: number,
  opts?: NormalizeAndTrimDecimalOptions
): number;
export function normalizeAndTrimDecimal(
  value: string,
  opts?: NormalizeAndTrimDecimalOptions
): string;

export function normalizeAndTrimDecimal(
  value: string | number | null | undefined,
  opts: NormalizeAndTrimDecimalOptions = {}
): string | number | null | undefined {
  const { mode = 'price', invalidNumberFallback = 0, invalidStringFallback = '' } = opts;

  // null/undefined باید دقیقاً همون برگردن
  if (value === null) return null;
  if (value === undefined) return undefined;

  // اگر number نامعتبره، طبق قرارداد 0
  if (typeof value === 'number' && !Number.isFinite(value)) return invalidNumberFallback;

  // تبدیل ورودی به raw decimal string (ترجیحاً دقیق و نرمال)
  const raw = toRawDecimalString(value, { returnNullOnEmpty: true });

  // raw تهی/نامعتبر
  if (raw == null || raw.trim() === '') {
    return typeof value === 'number' ? invalidNumberFallback : invalidStringFallback;
  }

  let outStr: string;

  if (mode === 'integer') {
    // غیرقیمت: اعشار نمی‌خوایم → truncate (نه round) برای جلوگیری از تغییر غیرمنتظره
    // اگر round می‌خوای بگو تا عوضش کنم.
    // raw ممکنه خیلی بزرگ باشه؛ با string کار می‌کنیم.
    const m = raw.match(/^\s*([+-]?)(\d+)(?:\.(\d+))?\s*$/);
    if (!m) {
      return typeof value === 'number' ? invalidNumberFallback : invalidStringFallback;
    }
    const sign = m[1] ?? '';
    const intPart = m[2] ?? '0';
    // نرمال‌سازی -0
    outStr = `${sign}${intPart}`.replace(/^-0$/, '0');
  } else {
    // price: اعشار معنادار حفظ، فقط صفرهای بی‌اثر حذف
    outStr = trimTrailingZerosDecimal(raw);
  }

  // حفظ تایپ ورودی/خروجی
  if (typeof value === 'number') {
    // توجه: برای اعداد خیلی بزرگ یا دقیق، number دقت رو از دست می‌ده
    // ولی طبق قرارداد باید number برگرده.
    const n = Number(outStr);
    return Number.isFinite(n) ? n : invalidNumberFallback;
  }

  return outStr;
}

/**
 * جداسازی سه‌رقمی اعداد (هزارگان)
 * @param inputValue - عدد یا رشته ورودی
 * @param decimals - تعداد ارقام اعشار (پیش‌فرض: 0)
 * @param separator - جداکننده هزارگان (پیش‌فرض: ',')
 * @returns رشته فرمت‌شده یا null
 */
export const fThousandSeparator = (
  inputValue: number | string | null | undefined,
  decimals: number = 0,
  separator: string = ','
): string | null => {
  const num = processInput(inputValue);
  if (num === null) return null;

  const fixed = num.toFixed(decimals);
  const [integer, fractional] = fixed.split('.');

  const formattedInteger = integer.replace(/\B(?=(\d{3})+(?!\d))/g, separator);
  return fractional ? `${formattedInteger}.${fractional}` : formattedInteger;
};
