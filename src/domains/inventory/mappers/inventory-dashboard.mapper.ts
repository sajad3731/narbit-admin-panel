import type {
  CurrencyType,
  InventoryDashboardOutputDTOV1,
  InventoryDashboardRowOutputDTOV1,
} from '@/api/generated/api';

import {
  addDecimalStrings,
  divideDecimalStrings,
  formatAmountByCurrency,
  multiplyDecimalStrings,
  percent,
  rialToToman,
} from '@/utils/number';

import { INVENTORY_STATE_PRIORITY, type InventoryState } from '@/types/inventory-movement.types';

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
    deviation_percent:
      row.deviation_percent == null ? null : percent(row.deviation_percent, 2, true),
    warn_deviation_percent:
      row.warn_deviation_percent == null
        ? null
        : percent(row.warn_deviation_percent, undefined, true),
    alert_deviation_percent:
      row.alert_deviation_percent == null
        ? null
        : percent(row.alert_deviation_percent, undefined, true),
    state: row.state as InventoryState,
  };
};

// ----------------------------------------------------------------------

/**
 * One currency across every provider holding it — the figures a per-currency
 * card shows. The keys are the row's own: each is that row figure added up.
 */
export type InventoryCurrencySummary = Pick<
  InventoryDashboardRowOutputDTOV1,
  'currency_type' | 'currency_meta'
> &
  Record<
    | 'initial_balance'
    | 'current_balance'
    | 'bought_from_user_volume'
    | 'bought_from_user_avg_price'
    | 'sold_to_user_volume'
    | 'sold_to_user_avg_price',
    string | null
  > & { state: InventoryState };

type SummedKey =
  'initial_balance' | 'current_balance' | 'bought_from_user_volume' | 'sold_to_user_volume';

/** Decimal strings added up without `Number`; `null` when there is nothing to add. */
const sumDecimals = (values: (string | null)[]) =>
  values.reduce<string | null>(
    (total, value) => (value == null ? total : addDecimalStrings(total, value)),
    null
  );

/**
 * A side's average price across providers, each weighed by the volume it
 * traded: Σ(volume × avg price) ÷ Σ volume, over the providers that have a
 * price. Rial in and out, cut to a whole rial.
 */
const weightedAvgPrice = (
  rows: InventoryDashboardRowOutputDTOV1[],
  volumeKey: 'bought_from_user_volume' | 'sold_to_user_volume',
  priceKey: 'bought_from_user_avg_price' | 'sold_to_user_avg_price'
) => {
  const priced = rows.filter((row) => row[priceKey] != null);
  const weighted = sumDecimals(
    priced.map((row) => multiplyDecimalStrings(row[volumeKey], row[priceKey]))
  );
  const volume = sumDecimals(priced.map((row) => row[volumeKey]));

  return weighted != null && volume != null ? divideDecimalStrings(weighted, volume) : null;
};

const summarizeCurrency = (rows: InventoryDashboardRowOutputDTOV1[]): InventoryCurrencySummary => {
  const [{ currency_type, currency_meta }] = rows;
  const total = (key: SummedKey) =>
    formatAmountByCurrency(sumDecimals(rows.map((row) => row[key])), currency_type, currency_meta);

  return {
    currency_type,
    currency_meta,
    // As urgent as its most urgent provider.
    state: rows
      .map((row) => row.state as InventoryState)
      .reduce((urgent, state) =>
        INVENTORY_STATE_PRIORITY[state] < INVENTORY_STATE_PRIORITY[urgent] ? state : urgent
      ),
    initial_balance: total('initial_balance'),
    current_balance: total('current_balance'),
    bought_from_user_volume: total('bought_from_user_volume'),
    sold_to_user_volume: total('sold_to_user_volume'),
    bought_from_user_avg_price: rialToToman(
      weightedAvgPrice(rows, 'bought_from_user_volume', 'bought_from_user_avg_price')
    ),
    sold_to_user_avg_price: rialToToman(
      weightedAvgPrice(rows, 'sold_to_user_volume', 'sold_to_user_avg_price')
    ),
  };
};

const summarizeByCurrency = (rows: InventoryDashboardRowOutputDTOV1[]) => {
  const currencies = [...new Set(rows.map((row) => row.currency_type))];

  return Object.fromEntries(
    currencies.map((currency) => [
      currency,
      summarizeCurrency(rows.filter((row) => row.currency_type === currency)),
    ])
  ) as Partial<Record<CurrencyType, InventoryCurrencySummary>>;
};

// ----------------------------------------------------------------------

export type MappedInventoryDashboard = ReturnType<typeof mapInventoryDashboard>;

export const mapInventoryDashboard = (data: InventoryDashboardOutputDTOV1) => ({
  ...data,
  rows: data.rows.map(mapInventoryDashboardRow),
  // Derived, no api counterpart. Summed on the raw rows — adding up amounts
  // already cut to precision would drift.
  summaryByCurrency: summarizeByCurrency(data.rows),
});
