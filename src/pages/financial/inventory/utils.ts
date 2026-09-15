import type { MappedInventoryDashboardRow } from '@/domains/inventory/mappers/inventory-dashboard.mapper';

import { TradeSideType } from '@/api/generated/api';
import {
  INVENTORY_STATE_PRIORITY,
  InventoryNeed,
  InventoryState,
} from '@/types/inventory-movement.types';

// ----------------------------------------------------------------------

type Row = MappedInventoryDashboardRow;

/** The sign of a decimal string, read off the string itself so no float is involved. */
export const signOfAmount = (value: string | null | undefined): -1 | 0 | 1 => {
  const trimmed = value?.trim() ?? '';
  if (!trimmed || /^[-+]?0*\.?0*$/.test(trimmed)) return 0;
  return trimmed.startsWith('-') ? -1 : 1;
};

/** A plain unsigned decimal, as typed into an amount field. */
export const isPlainDecimal = (value: string): boolean => /^(\d+\.?\d*|\.\d+)$/.test(value);

/** A strictly positive plain decimal, as typed into an amount field. */
export const isPositiveDecimal = (value: string): boolean =>
  isPlainDecimal(value) && signOfAmount(value) > 0;

/**
 * The unit shown beside a row's amounts. Falls back to the code: with no
 * currency at all `ShowCurrency` would take a crypto amount for rial and drop
 * its decimals.
 */
export const unitOf = ({
  currency_meta,
  currency_type,
}: Pick<Row, 'currency_meta' | 'currency_type'>) => currency_meta?.persian_name ?? currency_type;

/**
 * What a pair needs to get back to its desired balance. Only a pair outside its
 * tolerance needs anything: inside it — or untracked — it counts as balanced
 * even when the delta is not exactly zero, so a rounding-sized surplus never
 * reads as "needs sale".
 */
export const getInventoryNeed = ({
  state,
  delta,
}: {
  state: InventoryState;
  delta: string | null;
}): InventoryNeed => {
  if (state === InventoryState.OK || state === InventoryState.UNTRACKED) {
    return InventoryNeed.BALANCED;
  }

  const sign = signOfAmount(delta);
  if (sign < 0) return InventoryNeed.SUPPLY;
  return sign > 0 ? InventoryNeed.SALE : InventoryNeed.BALANCED;
};

/** The side that settles a signed amount: a shortfall is bought back, a surplus sold off. */
export const sideForAmount = (value: string | null | undefined): TradeSideType =>
  signOfAmount(value) < 0 ? TradeSideType.BUY : TradeSideType.SELL;

/**
 * The break-even price of settling on a side. Buying back what was sold to
 * users loses money above the price they paid, and selling off what was bought
 * from them loses money below the price the platform paid — the same
 * opposite-flow average the preview endpoint reports as `reference_avg_price`.
 */
export const stopLossPrice = (
  {
    bought_from_user_avg_price,
    sold_to_user_avg_price,
  }: Pick<Row, 'bought_from_user_avg_price' | 'sold_to_user_avg_price'>,
  side: TradeSideType
): string | null =>
  side === TradeSideType.BUY ? sold_to_user_avg_price : bought_from_user_avg_price;

/** Most urgent state first; within a state, the widest deviation first. */
export const compareByUrgency = (a: Row, b: Row): number => {
  const stateDiff = INVENTORY_STATE_PRIORITY[a.state] - INVENTORY_STATE_PRIORITY[b.state];
  if (stateDiff !== 0) return stateDiff;

  // Only orders the rows — no figure is shown from it.
  const deviation = (row: Row) =>
    row.deviation_percent ? Number(row.deviation_percent) : -Infinity;
  return deviation(b) - deviation(a);
};
