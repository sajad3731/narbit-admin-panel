export const inventoryDeltaColor = (
  value: string | number | null | undefined
): 'success.main' | 'error.main' | 'text.primary' => {
  if (value === null || value === undefined || value === '') return 'text.primary';
  const numeric = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numeric) || numeric === 0) return 'text.primary';
  return numeric > 0 ? 'success.main' : 'error.main';
};
