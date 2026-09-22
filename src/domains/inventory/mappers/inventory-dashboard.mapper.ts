import type { DateInput } from '@/utils/date';
import type {
  CurrencyType,
  InventoryDashboardOutputDTOV1,
  InventoryDashboardRowOutputDTOV1,
  OtcGetInventoryDashboardParams,
} from '@/api/generated/api';

import { toApiDateTime } from '@/utils/date';
import {
  addDecimalStrings,
  divideDecimalStrings,
  formatAmountByCurrency,
  multiplyDecimalStrings,
  percent,
  rialToToman,
} from '@/utils/number';

import { INVENTORY_STATE_PRIORITY, type InventoryState } from '@/types/inventory-movement.types';

/** Whatever the date pickers hold; they narrow the user-flow figures only. */
export type MappedInventoryDashboardInput = {
  date_from?: DateInput;
  date_to?: DateInput;
};

/** The pickers only offer whole days, so the range runs from midnight of the first to the end of the last. */
export const mapInventoryDashboardInput = ({
  date_from,
  date_to,
}: MappedInventoryDashboardInput): OtcGetInventoryDashboardParams => ({
  date_from: toApiDateTime(date_from, 'start'),
  date_to: toApiDateTime(date_to, 'end'),
});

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
    settlement_delta: amount(row.settlement_delta),
    settlement_remainder_today: amount(row.settlement_remainder_today),
    // Unit prices are always rial, whatever the row's currency.
    bought_from_user_avg_price: rialToToman(row.bought_from_user_avg_price),
    sold_to_user_avg_price: rialToToman(row.sold_to_user_avg_price),
    settlement_remainder_avg_price: rialToToman(row.settlement_remainder_avg_price),
    topup_reference_price: rialToToman(row.topup_reference_price),
    withdrawal_reference_price: rialToToman(row.withdrawal_reference_price),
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
    | 'sold_to_user_avg_price'
    | 'settlement_remainder'
    | 'settlement_delta'
    | 'topup_reference_price'
    | 'withdrawal_reference_price',
    string | null
  > & { state: InventoryState };

type SummedKey =
  | 'initial_balance'
  | 'current_balance'
  | 'bought_from_user_volume'
  | 'sold_to_user_volume'
  | 'settlement_remainder'
  | 'settlement_delta';

/** Decimal strings added up without `Number`; `null` when there is nothing to add. */
const sumDecimals = (values: (string | null)[]) =>
  values.reduce<string | null>(
    (total, value) => (value == null ? total : addDecimalStrings(total, value)),
    null
  );

/**
 * A price across providers, each weighed by the volume behind it:
 * Σ(weight × price) ÷ Σ weight, over the providers that have a price. Rial in
 * and out, cut to a whole rial.
 */
const weightedPrice = (
  rows: InventoryDashboardRowOutputDTOV1[],
  weightOf: (row: InventoryDashboardRowOutputDTOV1) => string,
  priceKey:
    | 'bought_from_user_avg_price'
    | 'sold_to_user_avg_price'
    | 'topup_reference_price'
    | 'withdrawal_reference_price'
) => {
  const priced = rows.filter((row) => row[priceKey] != null);
  const weighted = sumDecimals(
    priced.map((row) => multiplyDecimalStrings(weightOf(row), row[priceKey]))
  );
  const volume = sumDecimals(priced.map(weightOf));

  return weighted != null && volume != null ? divideDecimalStrings(weighted, volume) : null;
};

/** The part of a signed leftover on one side, without its sign — 0 when it is on the other. */
const leftoverOn = (row: InventoryDashboardRowOutputDTOV1, side: 'short' | 'surplus') => {
  const remainder = row.settlement_remainder.trim();
  const isNegative = remainder.startsWith('-');
  const isZero = !/[1-9]/.test(remainder);
  if (isZero || isNegative !== (side === 'short')) return '0';

  return remainder.replace(/^[-+]/, '');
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
    settlement_remainder: total('settlement_remainder'),
    settlement_delta: total('settlement_delta'),
    bought_from_user_avg_price: rialToToman(
      weightedPrice(rows, (row) => row.bought_from_user_volume, 'bought_from_user_avg_price')
    ),
    sold_to_user_avg_price: rialToToman(
      weightedPrice(rows, (row) => row.sold_to_user_volume, 'sold_to_user_avg_price')
    ),
    // A topup's reference blends what was sold to users with a short leftover, a
    // withdrawal's what was bought from them with a surplus one — weigh alike.
    topup_reference_price: rialToToman(
      weightedPrice(
        rows,
        (row) => addDecimalStrings(row.sold_to_user_volume, leftoverOn(row, 'short')) ?? '0',
        'topup_reference_price'
      )
    ),
    withdrawal_reference_price: rialToToman(
      weightedPrice(
        rows,
        (row) => addDecimalStrings(row.bought_from_user_volume, leftoverOn(row, 'surplus')) ?? '0',
        'withdrawal_reference_price'
      )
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
