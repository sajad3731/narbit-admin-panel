// Coloring helpers for OTC settlement mismatch.
// Modeled on `inventoryDeltaColor` in src/domains/inventory/utils.ts.

/**
 * Chip/semantic color for a signed mismatch amount.
 * Positive (user received more than expected) → success.
 * Negative (user received less than expected) → error.
 * Zero → default.
 */
export const otcMismatchColor = (signedAmount: number): 'success' | 'error' | 'default' => {
  if (signedAmount > 0) return 'success';
  if (signedAmount < 0) return 'error';
  return 'default';
};

/**
 * sx `color` token for a signed mismatch amount, matching the inventory pages.
 */
export const otcMismatchTextColor = (
  signedAmount: number
): 'success.main' | 'error.main' | 'text.primary' => {
  if (signedAmount > 0) return 'success.main';
  if (signedAmount < 0) return 'error.main';
  return 'text.primary';
};
