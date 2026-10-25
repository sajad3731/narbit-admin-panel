import type { MoneyLike } from './types';

import { CurrencyType, type CurrencyMeta } from '@/api/generated/api';
import { CONFIG } from '@/global-config';
import { getRememberedCurrencyPrecision } from './currency-precision';
import { normalizeAndTrimDecimal } from './format';
import { toTruncatedIntStringOrNull } from './raw-decimal';
import type Decimal from 'decimal.js';
import { CustomDecimal, decimalize } from './decimal';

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

  const tomanAbs = abs.length <= 1 ? '0' : abs.slice(0, -1).replace(/^0+(?=\d)/, '') || '0';
  // Under 10 rial is zero toman, and zero carries no sign ("-0").
  const tomanStr = tomanAbs === '0' ? '0' : sign + tomanAbs;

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

  // ×10 — zero stays "0" rather than "00".
  const rialStr = abs === '0' ? '0' : `${sign}${abs}0`;
  return castIntStringToSameType(rialStr, v as any) as Preserve<T>;
}

/**
 * Whether an amount is in IRR: the code itself, `ریال` for responses that label
 * the currency in Persian, or no currency at all — IRR is the platform default,
 * so an amount that names no currency anywhere is taken to be rial.
 */
export const isIrrCurrency = (currency?: string | null): boolean =>
  !currency || currency === 'IRR' || currency === 'ریال';

/**
 * IRR amounts are converted to toman on the way in and typed as toman on the way
 * out, so the unit rendered beside them has to read toman rather than echo the
 * API's currency code — otherwise the figure is off by 10x as the admin reads it.
 */
export const isTomanDisplayCurrency = isIrrCurrency;

/**
 * تومان -> ریال بر اساس نوع ارز (سمت ارسال به سرور)
 * Outgoing counterpart of `formatAmountByCurrency`: IRR values are entered as
 * toman in the UI and must be sent to the backend as rial; values in any other
 * currency are already in their own unit and pass through unchanged. A value
 * with no currency is IRR (see `isIrrCurrency`).
 * Note: unit prices are always rial regardless of currency — use `tomanToRial`
 * directly for those.
 */
export function toRialByCurrency<T extends MoneyLike>(
  value: T,
  currency?: string | null
): Preserve<T> {
  return isIrrCurrency(currency) ? tomanToRial(value) : (value as unknown as Preserve<T>);
}

// ----------------------------------------------------------------------

/**
 * The only part of a currency's meta `formatAmountByCurrency` reads. Typed
 * structurally so the row's embedded `CurrencyMeta` and an entry of the
 * currencies config both fit without a cast.
 */
export type AmountPrecisionMeta = Pick<CurrencyMeta, 'precision'>;

// The USD stablecoins, which all share one precision. Listed through the generated
// enum so a code the API renames or drops fails the build here instead of quietly
// falling out of the set. Commodity-backed tokens (PAXG, XAUt) are deliberately
// absent — they are priced in USD but carry their own precision. Only read when a
// value arrives with no meta at all — see `formatAmountByCurrency`.
const STABLECOIN_CURRENCIES: ReadonlySet<string> = new Set<CurrencyType>([
  CurrencyType.USDT,
  CurrencyType.USDC,
  CurrencyType.DAI,
  CurrencyType.USDE,
  CurrencyType.USDG,
  CurrencyType.USDD,
  CurrencyType.USD1,
  CurrencyType.PYUSD,
  CurrencyType.RLUSD,
]);

/**
 * Make a raw backend amount display-ready: all unit/precision changes happen
 * here, the UI only adds separators/labels.
 *
 * - IRR is converted rial → toman in whole units (rial and toman carry no
 *   decimals), decided by the currency code — a missing code means IRR, the
 *   platform default. That is a unit conversion, not a precision cut.
 * - Every other currency keeps its decimals, cut to the precision on `meta`.
 *   Pass the row's own embedded meta first and the currencies config as the
 *   fallback (`row.currency_meta ?? metaByCode?.[row.currency]`) — the cut
 *   happens on the string form, never through `Number`.
 * - With no meta passed, the precision the currencies config returned for that
 *   code is used instead, so a figure formatted away from its config is still cut
 *   correctly. Before that config has loaded anywhere the USD stablecoins fall
 *   back to `CONFIG.stablecoinPrecision`, and anything else only has its padding
 *   zeros trimmed.
 *
 * Null/undefined pass through so the UI can render its empty state.
 */
export function formatAmountByCurrency(
  value: string,
  currency: string | null | undefined,
  meta?: AmountPrecisionMeta | null
): string;
export function formatAmountByCurrency(
  value: string | null,
  currency: string | null | undefined,
  meta?: AmountPrecisionMeta | null
): string | null;
export function formatAmountByCurrency(
  value: string | null | undefined,
  currency: string | null | undefined,
  meta?: AmountPrecisionMeta | null
): string | null | undefined;
export function formatAmountByCurrency(
  value: string | null | undefined,
  currency: string | null | undefined,
  meta?: AmountPrecisionMeta | null
): string | null | undefined {
  if (value == null) return value;
  if (isIrrCurrency(currency)) return rialToToman(value);
  const precision =
    meta?.precision ??
    getRememberedCurrencyPrecision(currency) ??
    (STABLECOIN_CURRENCIES.has(currency ?? '') ? CONFIG.stablecoinPrecision : undefined);
  return normalizeAndTrimDecimal(value, precision ? { precision } : undefined);
}

type Num = string | number | null | undefined | bigint;

export function calculateFee(
  amount: Num,
  rate: Num, // e.g. "0.002" for 0.2%
  minFee: Num,
  maxFee: Num,
  dp = 8
): Decimal {
  const raw = decimalize(amount).times(decimalize(rate));

  const clamped = CustomDecimal.min(CustomDecimal.max(raw, decimalize(minFee)), decimalize(maxFee));

  // explicit mode, otherwise the clone's ROUND_DOWN is used
  return clamped.toDP(dp, CustomDecimal.ROUND_UP);
}
