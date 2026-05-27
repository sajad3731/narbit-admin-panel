import type { CurrencyMeta } from 'src/api/generated/api';

import { fNumber } from 'src/utils/format-number';

import { type InventoryState, INVENTORY_STATE_PRIORITY } from './types';

const parsePrecision = (meta: CurrencyMeta | null | undefined): number => {
  if (!meta?.precision) return 2;
  const parsed = Number(meta.precision);
  return Number.isFinite(parsed) ? Math.max(0, Math.min(20, Math.trunc(parsed))) : 2;
};

export const formatInventoryBalance = (
  value: string | number | null | undefined,
  meta: CurrencyMeta | null | undefined
): string => {
  if (value === null || value === undefined || value === '') return '—';
  const precision = parsePrecision(meta);
  return fNumber(value, { maximumFractionDigits: precision, minimumFractionDigits: 0 });
};

export const formatInventoryPercent = (value: string | null | undefined): string => {
  if (value === null || value === undefined || value === '') return '—';
  return `${fNumber(value, { maximumFractionDigits: 2 })}%`;
};

export const compareInventoryRowsByState = <
  T extends { state: InventoryState; deviationPercent: string | null },
>(
  a: T,
  b: T
): number => {
  const stateDiff = INVENTORY_STATE_PRIORITY[a.state] - INVENTORY_STATE_PRIORITY[b.state];
  if (stateDiff !== 0) return stateDiff;
  const aDev = a.deviationPercent ? Number(a.deviationPercent) : -Infinity;
  const bDev = b.deviationPercent ? Number(b.deviationPercent) : -Infinity;
  return bDev - aDev;
};

export const inventoryDeltaColor = (
  value: string | number | null | undefined
): 'success.main' | 'error.main' | 'text.primary' => {
  if (value === null || value === undefined || value === '') return 'text.primary';
  const numeric = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numeric) || numeric === 0) return 'text.primary';
  return numeric > 0 ? 'success.main' : 'error.main';
};
