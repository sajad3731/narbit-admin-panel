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
 * The explorer templates behave like the contract address: a blank input means
 * "this config has no explorer link", which is `null` rather than a dropped key
 * — otherwise a template that was set could never be cleared.
 */
export const toOptionalUrlTemplate = (template?: string | null): string | null =>
  template?.trim() || null;

/**
 * The address pattern is cleared the same way: a blank input travels as `null`,
 * so a pattern that was set can be removed instead of silently kept.
 */
export const toOptionalAddressRegex = (pattern?: string | null): string | null =>
  pattern?.trim() || null;

// The explorer link used to be filled in here from the network config's
// template; the API now sends the finished `explorer_transaction_url` on the
// deposit and the withdrawal themselves, so nothing builds it by hand anymore.
