import type { NetworkCurrencyType } from '@/api/generated/api';

import { toRawDecimalString, trimTrailingZerosDecimal } from '@/utils/number';

// ================================================================= //

/**
 * A NATIVE currency is the chain's own coin (ETH on Ethereum, TRX on Tron), so
 * it has no token contract; every other standard is a token and does.
 */
export const hasContractAddress = (networkCurrencyType?: NetworkCurrencyType | null): boolean =>
  Boolean(networkCurrencyType) && networkCurrencyType !== 'NATIVE';

/**
 * Amounts travel to and from the API as decimal strings (`"0.0005"`) — it
 * validates them against `^[+-]?0*\d*\.?\d*$`, and a float round-trip would lose
 * precision on the small values crypto fees are made of. They are therefore
 * passed through untouched; only the "not filled in" case is normalized here,
 * since an empty input means "leave it to the backend default", not `0`.
 */
export const toOptionalAmount = (amount?: string | null): string | undefined =>
  amount == null || amount === '' ? undefined : amount;

/**
 * How many decimals an amount should keep is still open — the backend returns
 * them padded to the column's scale (`"0.50000000"`), and a zero in scientific
 * notation (`"0E-18"`). Until that is settled, no digit that carries value is
 * touched: the notation is expanded and the trailing zeros go, which changes how
 * the amount reads without changing what it is.
 *
 * An amount that does not parse as a decimal is passed through as it came — it
 * is not this rule's place to decide that a value the API sent is not a value.
 */
export const toMeaningfulAmount = (amount?: string | null): string | undefined => {
  const normalized = toOptionalAmount(amount);

  if (normalized === undefined) return undefined;

  return trimTrailingZerosDecimal(
    toRawDecimalString(normalized, { returnNullOnEmpty: false }) || normalized
  );
};

/** An unset contract address is sent as `null`, which is how the API clears it. */
export const toOptionalContractAddress = (
  contractAddress: string | null | undefined,
  networkCurrencyType?: NetworkCurrencyType | null
): string | null => (hasContractAddress(networkCurrencyType) ? contractAddress || null : null);

/**
 * Turns an explorer URL template into a link. The backend does not document the
 * placeholder it writes the templates with, so whatever sits between the first
 * braces — `{hash}`, `{tx_hash}`, `{address}` — is what gets replaced, and a
 * `%s` is honoured too. A template with neither is left alone rather than
 * guessed at, and no template at all means there is no link to offer.
 */
export const buildExplorerUrl = (
  template?: string | null,
  value?: string | null
): string | undefined => {
  if (!template || !value) return undefined;

  const filled = template.replace(/\{[^}]*\}|%s/, encodeURIComponent(value));

  return filled === template ? undefined : filled;
};
