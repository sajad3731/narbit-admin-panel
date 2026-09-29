// Semantic color for a signed amount (delta, mismatch, variance, …).
// Shared across the inventory and OTC sections, which previously kept
// near-identical copies of this logic.

type SignedAmount = string | number | null | undefined;

// -1 / 0 / 1 — `0` also covers empty, null, undefined and non-numeric input.
const signOf = (value: SignedAmount): -1 | 0 | 1 => {
  if (value === null || value === undefined || value === '') return 0;
  const numeric = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numeric) || numeric === 0) return 0;
  return numeric > 0 ? 1 : -1;
};

/**
 * `sx` `color` token for a signed amount. Positive → success, negative →
 * error, zero/empty/invalid → neutral.
 */
export const signedAmountSxColor = (
  value: SignedAmount
): 'success.main' | 'error.main' | 'text.primary' => {
  const sign = signOf(value);
  if (sign === 0) return 'text.primary';
  return sign > 0 ? 'success.main' : 'error.main';
};

/**
 * MUI `Chip`/`Label` `color` for a signed amount. Positive → success, negative
 * → error, zero/empty/invalid → default.
 */
export const signedAmountChipColor = (value: SignedAmount): 'success' | 'error' | 'default' => {
  const sign = signOf(value);
  if (sign === 0) return 'default';
  return sign > 0 ? 'success' : 'error';
};
