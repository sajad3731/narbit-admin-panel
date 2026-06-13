import type { CurrencyMeta } from 'src/api/generated/api';

// ----------------------------------------------------------------------

/** `base / quote` market label, preferring Persian currency names when present. */
export const marketLabel = (
  baseCurrency: string,
  quoteCurrency: string,
  baseMeta?: CurrencyMeta | null,
  quoteMeta?: CurrencyMeta | null
): string =>
  `${baseMeta?.persian_name ?? baseCurrency} / ${quoteMeta?.persian_name ?? quoteCurrency}`;
