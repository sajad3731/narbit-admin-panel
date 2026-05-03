import { formatNumberLocale } from 'src/locales';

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

export function fNumber(inputValue: InputNumberValue, options?: Options) {
  const locale = formatNumberLocale() || DEFAULT_LOCALE;

  const number = processInput(inputValue);
  if (number === null) return '';

  const fm = new Intl.NumberFormat(locale.code, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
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
export function fThousandSeparator(
  inputValue: number | string | null | undefined,
  decimals: number = 0,
  separator: string = ','
): string | null {
  const num = processInput(inputValue);

  if (num === null) return null;

  // جدا کردن قسمت صحیح و اعشار
  const fixed = num.toFixed(decimals);
  const [integer, decimal] = fixed.split('.');

  // اضافه کردن جداکننده سه‌رقمی از راست
  const formatted = integer.replace(/\B(?=(\d{3})+(?!\d))/g, separator);

  // اگر اعشار داریم، اضافه می‌کنیم
  return decimal ? `${formatted}.${decimal}` : formatted;
}

// src/utils/currency.ts

/**
 * تبدیل ریال به تومان
 */
export function rialToToman(rial: string | number | null | undefined): number | null {
  if (rial == null) return null;
  if (typeof rial === 'string') {
    rial = Number(rial);
  }
  return Math.floor(rial / 10);
}

/**
 * تبدیل تومان به ریال
 */
export function tomanToRial(toman: number | null | undefined): number | null {
  if (toman == null) return null;
  return toman * 10;
}

export const pboneNumberFormatter = () => {};

// src/utils/normalize-digits.ts

const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

/**
 * تبدیل اعداد فارسی و عربی به انگلیسی
 */
export function normalizeDigits(value: string | number | null | undefined): string {
  if (value == null) return '';

  let str = String(value);

  // تبدیل فارسی
  persianDigits.forEach((persian, index) => {
    str = str.replace(new RegExp(persian, 'g'), String(index));
  });

  // تبدیل عربی
  arabicDigits.forEach((arabic, index) => {
    str = str.replace(new RegExp(arabic, 'g'), String(index));
  });

  return str;
}

/**
 * تبدیل و parse به عدد
 */
export function parseNumber(value: string | number | null | undefined): number | null {
  const normalized = normalizeDigits(value);
  if (!normalized || normalized.trim() === '') return null;

  const num = Number(normalized);
  return Number.isNaN(num) ? null : num;
}
