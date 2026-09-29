// The currencies config's precisions, kept module-level so an amount that reaches
// `formatAmountByCurrency` without its meta still gets cut to the digits the
// backend actually defines for that currency — the alternative is threading
// `metaByCode` through every mapper that formats a figure.

/** `precision` per currency code, e.g. `USDT -> "0.001"`, as the API sends it (a step, not a digit count). */
const precisionByCurrency = new Map<string, string>();

/**
 * Remember the precisions of a currencies-config response.
 *
 * Called from `mapCurrencies`, the one point the config enters the app, so the
 * map fills as soon as any screen has loaded it. This is a cache of a response
 * and never a source of truth: a row's own embedded meta still wins, and a code
 * that was never returned falls back to the config default — see
 * `formatAmountByCurrency`.
 */
export function rememberCurrencyPrecisions(
  metas: Iterable<{ code?: string | null; precision?: string | null }>
): void {
  for (const { code, precision } of metas) {
    if (code && precision) precisionByCurrency.set(code, precision);
  }
}

/**
 * The remembered precision for a currency, or `undefined` before the currencies
 * config has loaded anywhere — in which case the caller's own fallback applies.
 */
export const getRememberedCurrencyPrecision = (currency?: string | null): string | undefined =>
  currency ? precisionByCurrency.get(currency) : undefined;
