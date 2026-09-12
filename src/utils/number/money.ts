import type { MoneyLike } from './types';

import type { CurrencyMeta } from '@/api/generated/api';
import { CONFIG } from '@/global-config';
import { normalizeAndTrimDecimal } from './format';
import { toTruncatedIntStringOrNull } from './raw-decimal';

// The one money module for the panel: rial ⇄ toman conversion and the
// currency-aware formatting every mapper goes through. Everything here is
// string-based on purpose — amounts carry up to 18 decimals and `Number` drifts.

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
 * Outgoing counterpart of `formatAmountByCurrency`: IRR values are entered as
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

// ----------------------------------------------------------------------

/**
 * The only part of a currency's meta `formatAmountByCurrency` reads. Typed
 * structurally so the row's embedded `CurrencyMeta` and an entry of the
 * currencies config both fit without a cast.
 */
export type AmountPrecisionMeta = Pick<CurrencyMeta, 'precision'>;

/** A meta that also names its currency — all `formatAmountByMeta` needs. */
export type AmountMeta = Pick<CurrencyMeta, 'code' | 'precision'>;

/**
 * Make a raw backend amount display-ready: all unit/precision changes happen
 * here, the UI only adds separators/labels.
 *
 * - IRR is converted rial → toman, decided by the always-present currency code.
 *   That is a unit conversion, not a precision cut.
 * - Every other currency is cut to the precision on `meta`. Pass the row's own
 *   embedded meta first and the currencies config as the fallback
 *   (`row.currency_meta ?? metaByCode?.[row.currency]`) — the cut happens on the
 *   string form, never through `Number`.
 * - With no meta at all, USDT/USDC use the configured stablecoin precision and
 *   anything else only has its padding zeros trimmed.
 *
 * Null/undefined pass through so the UI can render its empty state.
 */
export function formatAmountByCurrency(
  value: string,
  currency: string,
  meta?: AmountPrecisionMeta | null
): string;
export function formatAmountByCurrency(
  value: string | null,
  currency: string,
  meta?: AmountPrecisionMeta | null
): string | null;
export function formatAmountByCurrency(
  value: string | null | undefined,
  currency: string,
  meta?: AmountPrecisionMeta | null
): string | null | undefined;
export function formatAmountByCurrency(
  value: string | null | undefined,
  currency: string,
  meta?: AmountPrecisionMeta | null
): string | null | undefined {
  if (value == null) return value;
  if (currency === 'IRR') return rialToToman(value);
  const precision =
    meta?.precision ??
    (currency === 'USDT' || currency === 'USDC' ? CONFIG.usdtPrecision : undefined);
  return normalizeAndTrimDecimal(value, precision ? { precision } : undefined);
}

/**
 * Convenience over `formatAmountByCurrency` for callers that only hold a
 * `CurrencyMeta` (which already carries the currency `code`). Without a meta the
 * currency is unknown, so the amount is only trimmed — never converted.
 */
export function formatAmountByMeta(value: string, meta?: AmountMeta | null): string;
export function formatAmountByMeta(value: string | null, meta?: AmountMeta | null): string | null;
export function formatAmountByMeta(
  value: string | null | undefined,
  meta?: AmountMeta | null
): string | null | undefined;
export function formatAmountByMeta(
  value: string | null | undefined,
  meta?: AmountMeta | null
): string | null | undefined {
  return formatAmountByCurrency(value, meta?.code ?? '', meta);
}
