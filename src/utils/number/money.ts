import type { MoneyLike } from './types';

import type { CurrencyMeta, CurrencyType } from '@/api/generated/api';
import { CONFIG } from '@/global-config';
import type { NormalizeInput } from './format';
import { normalizeAndTrimDecimal } from './format';
import { toTruncatedIntStringOrNull } from './raw-decimal';

// Rial <-> Toman conversion. String-based and integer-only to avoid float drift,
// preserving the exact input type via `Preserve<T>`.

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

/**
 * IRR amounts are converted to toman on the way in and typed as toman on the way
 * out, so the unit rendered beside them has to read toman rather than echo the
 * API's currency code — otherwise the figure is off by 10x as the admin reads it.
 * `ریال` is accepted too, for responses that label the currency in Persian.
 */
export const isTomanDisplayCurrency = (currency?: string | null): boolean =>
  !currency || currency === 'IRR' || currency === 'ریال';

/**
 * تومان -> ریال بر اساس نوع ارز (سمت ارسال به سرور)
 * Outgoing counterpart of `formatByCurrenciesObject`: IRR values are entered as
 * toman in the UI and must be sent to the backend as rial; values in any other
 * currency are already in their own unit and pass through unchanged.
 * Note: unit prices are always rial regardless of currency — use `tomanToRial`
 * directly for those.
 */
export function toRialByCurrency<T extends MoneyLike>(
  value: T,
  currency?: string | null
): Preserve<T> {
  return currency === 'IRR' ? tomanToRial(value) : (value as unknown as Preserve<T>);
}

type CurrencyMetaMap = Record<CurrencyType, { precision?: string | null }>;

export const formatByCurrenciesObject = (
  value?: string | null,
  currency?: CurrencyType | null,
  metaByCode?: CurrencyMetaMap
) => {
  if (!value) return value;

  if (currency === 'IRR') {
    return rialToToman(value);
  } else if (currency === 'USDT' || currency === 'USDC') {
    // USDC shares the configured stablecoin precision, the same way
    // `formatWithPrecision` treats it — the two have to agree, or the same
    // amount renders differently depending on which helper the mapper reached
    // for.
    return normalizeAndTrimDecimal(value, { precision: CONFIG.usdtPrecision });
  }

  const precision = currency ? metaByCode?.[currency]?.precision : undefined;

  return normalizeAndTrimDecimal(value, precision ? { precision } : undefined);
};

export function formatByCurrenciesMeta<T extends NormalizeInput>(
  value: T,
  metaData?: CurrencyMeta | null
) {
  if (!value) return value;

  if (metaData?.code === 'IRR') {
    return rialToToman(value);
  }

  const precision = metaData?.precision ?? null;

  return normalizeAndTrimDecimal(value, precision ? { precision } : undefined);
}

/**
 * `precision` is a step value (`"0.0001"`, `"1E-8"`) or a digit count — pass the
 * currency's own `precision` meta, not its code. The three currency codes are
 * accepted as shorthands only because their unit handling is fixed: IRR is
 * stored in rial and read in toman, and the two dollar stablecoins share one
 * configured precision.
 *
 * Anything else is treated as a step value, so handing this a code it does not
 * know (`"BTC"`) reads as "zero decimals" and silently drops the fraction.
 */
export const formatWithPrecision = (
  value?: string | null,
  precision?: string | 'IRR' | 'USDT' | 'USDC'
) => {
  if (!value) return '0';

  // Switched on the key rather than looked up in a prebuilt object: the object
  // form computed all three conversions on every call, and fell through to the
  // step-value branch whenever the matching one came back empty — which then
  // read `"IRR"` as a precision and truncated the value instead.
  switch (precision) {
    case 'IRR':
      return rialToToman(value);
    case 'USDT':
    case 'USDC':
      return normalizeAndTrimDecimal(value, { precision: CONFIG.usdtPrecision });
    default:
      return normalizeAndTrimDecimal(value, precision ? { precision } : undefined);
  }
};
