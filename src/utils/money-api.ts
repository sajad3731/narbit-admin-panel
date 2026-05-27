export type MoneyLike = string | number | bigint | null | undefined;

type Preserve<T> = T extends null
  ? null
  : T extends undefined
    ? undefined
    : T extends string
      ? string
      : T extends number
        ? number
        : T extends bigint
          ? bigint
          : never;

/* ---------------- helpers ---------------- */

const faDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'] as const;
const arDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;

function toEnDigits(str: string): string {
  let s = str;
  faDigits.forEach((d, i) => (s = s.replace(new RegExp(d, 'g'), String(i))));
  arDigits.forEach((d, i) => (s = s.replace(new RegExp(d, 'g'), String(i))));
  return s;
}

/**
 * تبدیل به رشته عددی خام (صحیح/اعشاری) برای parse کنترل‌شده.
 * نامعتبر => ''
 */
function toRawNumericString(value: string | number | bigint): string {
  let s = typeof value === 'string' ? value : String(value);
  s = toEnDigits(s).trim();
  if (!s) return '';

  // حذف جداکننده‌ها و فاصله‌ها
  s = s.replace(/,/g, '').replace(/٬/g, '').replace(/\s+/g, '');

  // فقط عدد (اختیاری منفی) + اعشار با نقطه
  if (!/^-?\d+(\.\d+)?$/.test(s)) return '';
  return s;
}

/**
 * truncate به سمت صفر و خروجی integer-string نرمال.
 * نامعتبر => null
 */
function toTruncatedIntStringOrNull(value: string | number | bigint): string | null {
  const raw = toRawNumericString(value);
  if (!raw) return null;

  const sign = raw.startsWith('-') ? '-' : '';
  const abs = sign ? raw.slice(1) : raw;

  const intPart = abs.split('.')[0]; // truncate فوری
  if (!intPart || !/^\d+$/.test(intPart)) return null;

  const normalized = intPart.replace(/^0+(?=\d)/, '') || '0';
  return sign + normalized;
}

function invalidFallbackSameType<T extends string | number | bigint>(v: T): T {
  if (typeof v === 'number') return 0 as T;
  if (typeof v === 'bigint') return 0n as T;
  return '' as T;
}

function castIntStringToSameType<T extends string | number | bigint>(intStr: string, like: T): T {
  if (typeof like === 'string') return intStr as T;
  if (typeof like === 'bigint') return BigInt(intStr) as T;
  return Number(intStr) as T; // number
}

/* ---------------- main functions ---------------- */

/**
 * ریال -> تومان
 * - اعشار ریال در بدو ورود truncate می‌شود
 * - خروجی تومان integer است (تقسیم صحیح بر 10)
 * - نوع خروجی دقیقاً Preserve<T> است
 */
export function rialToToman<T extends MoneyLike>(value: T): Preserve<T> {
  if (value === null) return null as Preserve<T>;
  if (value === undefined) return undefined as Preserve<T>;

  // از اینجا به بعد value قطعاً string|number|bigint است
  const v = value as Exclude<T, null | undefined> as string | number | bigint;

  const intStr = toTruncatedIntStringOrNull(v);
  if (intStr === null) {
    return invalidFallbackSameType(v as any) as Preserve<T>;
  }

  // تقسیم صحیح بر 10 (بدون اعشار)
  const sign = intStr.startsWith('-') ? '-' : '';
  const abs = sign ? intStr.slice(1) : intStr;

  const tomanAbs = abs.length <= 1 ? '0' : abs.slice(0, -1);
  const tomanStr = sign + (tomanAbs.replace(/^0+(?=\d)/, '') || '0');

  return castIntStringToSameType(tomanStr, v as any) as Preserve<T>;
}

/**
 * تومان -> ریال
 * - اعشار تومان در بدو ورود truncate می‌شود
 * - خروجی ریال integer است (×10)
 * - نوع خروجی دقیقاً Preserve<T> است
 */
export function tomanToRial<T extends MoneyLike>(value: T): Preserve<T> {
  if (value === null) return null as Preserve<T>;
  if (value === undefined) return undefined as Preserve<T>;

  const v = value as Exclude<T, null | undefined> as string | number | bigint;

  const intStr = toTruncatedIntStringOrNull(v);
  if (intStr === null) {
    return invalidFallbackSameType(v as any) as Preserve<T>;
  }

  const sign = intStr.startsWith('-') ? '-' : '';
  const abs = sign ? intStr.slice(1) : intStr;

  const rialStr = sign + (abs + '0'); // ×10
  return castIntStringToSameType(rialStr, v as any) as Preserve<T>;
}
