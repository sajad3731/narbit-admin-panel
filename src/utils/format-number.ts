import { formatNumberLocale } from 'src/locales';

import { toRawDecimalString } from './decimal-api';

// ----------------------------------------------------------------------

/*
 * Locales code
 * https://gist.github.com/raushankrjha/d1c7e35cf87e69aa8b4208a8171a8416
 */

export type InputNumberValue = string | number | null | undefined;

type Options = Intl.NumberFormatOptions;

const DEFAULT_LOCALE = { code: 'fa-IR', currency: 'IRR' };

function processInput(inputValue: InputNumberValue): number | null {
  if (inputValue == null || Number.isNaN(inputValue)) return null;
  return Number(inputValue);
}

// ----------------------------------------------------------------------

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

export function fNumber(inputValue: InputNumberValue, options?: Options) {
  const locale = formatNumberLocale() || DEFAULT_LOCALE;

  const inferredMaxFractionDigits =
    typeof inputValue === 'string' ? getFractionDigitsFromString(inputValue) : null;

  const number = processInput(inputValue);
  if (number === null) return '';

  const fm = new Intl.NumberFormat(locale.code, {
    minimumFractionDigits: 0,
    maximumFractionDigits: options?.maximumFractionDigits ?? inferredMaxFractionDigits ?? 2,
    ...options,
  }).format(number);

  return fm;
}

// ----------------------------------------------------------------------

export function fCurrency(inputValue: InputNumberValue, options?: Options) {
  const locale = formatNumberLocale() || DEFAULT_LOCALE;

  const number = processInput(inputValue);
  if (number === null) return '';

  const fm = new Intl.NumberFormat(locale.code, {
    style: 'currency',
    currency: locale.currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
    ...options,
  }).format(number);

  return fm;
}

// ----------------------------------------------------------------------

export function fPercent(inputValue: InputNumberValue, options?: Options) {
  const locale = formatNumberLocale() || DEFAULT_LOCALE;

  const number = processInput(inputValue);
  if (number === null) return '';

  const fm = new Intl.NumberFormat(locale.code, {
    style: 'percent',
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
    ...options,
  }).format(number / 100);

  return fm;
}

// ----------------------------------------------------------------------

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

// ----------------------------------------------------------------------

export function fData(inputValue: InputNumberValue) {
  const number = processInput(inputValue);
  if (number === null || number === 0) return '0 bytes';

  const units = ['bytes', 'Kb', 'Mb', 'Gb', 'Tb', 'Pb', 'Eb', 'Zb', 'Yb'];
  const decimal = 2;
  const baseValue = 1024;

  const index = Math.floor(Math.log(number) / Math.log(baseValue));
  const fm = `${parseFloat((number / baseValue ** index).toFixed(decimal))} ${units[index]}`;

  return fm;
}

// ----------------------------------------------------------------------

/**
 * جداسازی سه‌رقمی اعداد (هزارگان)
 * @param inputValue - عدد یا رشته ورودی
 * @param decimals - تعداد ارقام اعشار (پیش‌فرض: 0)
 * @param separator - جداکننده هزارگان (پیش‌فرض: ',' برای fa-IR)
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
  const [integer, decimal] = fixed.split('.');

  const formatted = integer.replace(/\B(?=(\d{3})+(?!\d))/g, separator);

  return decimal ? `${formatted}.${decimal}` : formatted;
};

const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

/**
 * تبدیل اعداد فارسی و عربی به انگلیسی
 */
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

/**
 * تبدیل و parse به عدد
 */
export const parseNumber = (value: string | number | null | undefined): number | null => {
  const normalized = normalizeDigits(value);
  if (!normalized || normalized.trim() === '') return null;

  const num = Number(normalized);
  return Number.isNaN(num) ? null : num;
};

const IRAN_PHONE_LENGTH = 10;
const IRAN_PHONE_WITH_ZERO_LENGTH = 11;

/**
 * افزودن +98 به ابتدای شماره همراه
 */
export const addPhoneCountryPrefix = (phone: string | null | undefined): string | null => {
  if (!phone) return null;

  let cleaned = normalizeDigits(phone.trim()).replace(/\s+/g, '');

  if (cleaned.startsWith('+98')) {
    cleaned = cleaned.substring(3);
  } else if (cleaned.startsWith('98')) {
    cleaned = cleaned.substring(2);
  } else if (cleaned.startsWith('0')) {
    cleaned = cleaned.substring(1);
  }

  if (cleaned.length !== IRAN_PHONE_LENGTH) {
    throw new Error(
      `Invalid phone number: ${phone}. Expected ${IRAN_PHONE_LENGTH} digits after country code, got ${cleaned.length}. (addPhoneCountryPrefix)`
    );
  }

  if (!cleaned.startsWith('9')) {
    throw new Error(
      `Invalid Iranian mobile number: ${phone}. Mobile numbers should start with 9. (addPhoneCountryPrefix)`
    );
  }

  return `+98${cleaned}`;
};

/**
 * حذف +98 از ابتدای شماره و تبدیل به فرمت 0xxx
 */
export const removePhoneCountryPrefix = (phone: string | null | undefined): string => {
  if (!phone) return '-';

  let cleaned = normalizeDigits(phone.trim()).replace(/\s+/g, '');

  if (cleaned.startsWith('0')) {
    if (cleaned.length !== IRAN_PHONE_WITH_ZERO_LENGTH) {
      throw new Error(
        `Invalid phone number: ${phone}. Expected ${IRAN_PHONE_WITH_ZERO_LENGTH} digits with leading 0, got ${cleaned.length}. (removePhoneCountryPrefix)`
      );
    }
    if (!cleaned.startsWith('09')) {
      throw new Error(
        `Invalid Iranian mobile number: ${phone}. Mobile numbers should start with 09. (removePhoneCountryPrefix)`
      );
    }
    return cleaned;
  }

  if (cleaned.startsWith('+98')) {
    cleaned = cleaned.substring(3);
  } else if (cleaned.startsWith('98')) {
    cleaned = cleaned.substring(2);
  }

  if (cleaned.length !== IRAN_PHONE_LENGTH) {
    throw new Error(
      `Invalid phone number: ${phone}. Expected ${IRAN_PHONE_LENGTH} digits after removing country code, got ${cleaned.length}. (removePhoneCountryPrefix)`
    );
  }

  if (!cleaned.startsWith('9')) {
    throw new Error(
      `Invalid Iranian mobile number: ${phone}. Mobile numbers should start with 9. (removePhoneCountryPrefix)`
    );
  }

  return `0${cleaned}`;
};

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

  // اگر اصلاً اعشار ندارد، همان را برگردان
  if (!s.includes('.')) return s;

  // حذف صفرهای انتهای اعشار
  const noZeros = s.replace(/(\.\d*?)0+$/, '$1');

  // اگر اعشار خالی شد (مثل "12.") نقطه را حذف کن
  const noDot = noZeros.replace(/\.$/, '');

  // نرمال‌سازی حالت‌هایی مثل "0.0" -> "0"
  return noDot === '-0' ? '0' : noDot;
}

export function normalizeAndTrimDecimal(value: string | number | null | undefined): string | null {
  const raw = toRawDecimalString(value, { returnNullOnEmpty: true });
  if (raw == null) return null;
  return trimTrailingZerosDecimal(raw);
}
