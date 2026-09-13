import type {
  InventoryDashboardOutputDTOV1,
  InventoryDashboardRowOutputDTOV1,
} from '@/api/generated/api';

import { formatAmountByCurrency, normalizeAndTrimDecimal, rialToToman } from '@/utils/number';

import { type InventoryState } from '@/types/inventory-movement.types';

export type MappedInventoryDashboardRow = ReturnType<typeof mapInventoryDashboardRow>;

export const mapInventoryDashboardRow = (row: InventoryDashboardRowOutputDTOV1) => {
  // Money values are formatted at the mapper boundary (rial → toman for IRR,
  // currency precision otherwise) so the view renders them as-is. The IRR
  // conversion keys off the always-present currency code, not the nullable meta.
  const amount = (value: string) =>
    formatAmountByCurrency(value, row.currency_type, row.currency_meta);

  return {
    ...row,
    initial_balance: formatAmountByCurrency(
      row.initial_balance,
      row.currency_type,
      row.currency_meta
    ),
    current_balance: amount(row.current_balance),
    desired_balance: amount(row.desired_balance),
    delta: amount(row.delta),
    bought_from_user_volume: amount(row.bought_from_user_volume),
    sold_to_user_volume: amount(row.sold_to_user_volume),
    settlement_remainder: amount(row.settlement_remainder),
    settlement_remainder_today: amount(row.settlement_remainder_today),
    // Unit prices are always rial, whatever the row's currency.
    bought_from_user_avg_price: rialToToman(row.bought_from_user_avg_price),
    sold_to_user_avg_price: rialToToman(row.sold_to_user_avg_price),
    warn_deviation_percent: normalizeAndTrimDecimal(row.warn_deviation_percent),
    alert_deviation_percent: normalizeAndTrimDecimal(row.alert_deviation_percent),
    state: row.state as InventoryState,
  };
};

export type MappedInventoryDashboard = ReturnType<typeof mapInventoryDashboard>;

export const mapInventoryDashboard = (data: InventoryDashboardOutputDTOV1) => ({
  ...data,
  rows: data.rows.map(mapInventoryDashboardRow),
});
