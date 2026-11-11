import type {
  GiftCardMarginItemOutputDTOV1,
  GiftCardOrdersPerDayItemOutputDTOV1,
  ServiceRequestStatusType,
} from '@/api/generated/api';
import type { Theme } from '@mui/material/styles';
import type { Dayjs } from 'dayjs';

import Decimal from 'decimal.js';

// ----------------------------------------------------------------------

/** The chart's series: the four outcomes, with both open statuses folded into one. */
export const STATUS_SERIES = [
  'COMPLETED',
  'PARTIALLY_COMPLETED',
  'REJECTED',
  'CANCELED',
  'OPEN',
] as const;
export type StatusSeries = (typeof STATUS_SERIES)[number];

const toSeries = (status: ServiceRequestStatusType): StatusSeries =>
  status === 'PENDING' || status === 'IN_PROGRESS' ? 'OPEN' : status;

/**
 * The same hues as the status chips, so a colour means one thing across the panel.
 * Steps picked with the dataviz palette validator: adjacent pairs pass CVD separation
 * in both modes; CANCELED is gray on purpose (nothing happened), and the legend plus
 * the table view carry identity for anyone who can't rely on colour.
 */
export const statusSeriesColor = (theme: Theme, series: StatusSeries) => {
  const dark = theme.palette.mode === 'dark';
  const { palette } = theme;
  const colors: Record<StatusSeries, string> = {
    COMPLETED: dark ? palette.success.main : palette.success.dark,
    PARTIALLY_COMPLETED: dark ? palette.secondary.light : palette.secondary.main,
    REJECTED: palette.error.main,
    CANCELED: dark ? palette.grey[600] : palette.grey[500],
    OPEN: dark ? palette.info.main : palette.info.dark,
  };
  return colors[series];
};

export interface DayRow {
  day: string;
  total: number;
  /** One count per API status, for the table view. */
  counts: Partial<Record<ServiceRequestStatusType, number>>;
  /** One count per chart series. */
  series: Record<StatusSeries, number>;
}

const emptySeries = (): Record<StatusSeries, number> => ({
  COMPLETED: 0,
  PARTIALLY_COMPLETED: 0,
  REJECTED: 0,
  CANCELED: 0,
  OPEN: 0,
});

/** The API sends one row per day and status; charts and tables want one row per day. */
export const pivotByDay = (items: GiftCardOrdersPerDayItemOutputDTOV1[]): DayRow[] => {
  const days = new Map<string, DayRow>();
  items.forEach(({ day, status_type, order_count }) => {
    const row = days.get(day) ?? { day, total: 0, counts: {}, series: emptySeries() };
    row.counts[status_type] = (row.counts[status_type] ?? 0) + order_count;
    row.series[toSeries(status_type)] += order_count;
    row.total += order_count;
    days.set(day, row);
  });
  return [...days.values()].sort((a, b) => a.day.localeCompare(b.day));
};

/** Period totals per series, for the KPI tiles. */
export const sumSeries = (rows: DayRow[]) =>
  rows.reduce((acc, row) => {
    STATUS_SERIES.forEach((key) => {
      acc[key] += row.series[key];
    });
    return acc;
  }, emptySeries());

// ----------------------------------------------------------------------

type MoneyKey =
  | 'settled_usdt'
  | 'refunded_usdt'
  | 'revenue_fees_usdt'
  | 'tax_usdt'
  | 'discount_usdt'
  | 'cost_usdt'
  | 'margin_usdt';

/** Summed in Decimal: money columns arrive as strings. */
export const sumMargins = (rows: GiftCardMarginItemOutputDTOV1[]) => {
  const sum = (key: MoneyKey) =>
    rows.reduce((acc, row) => acc.plus(row[key] || 0), new Decimal(0)).toFixed();

  return {
    order_count: rows.reduce((acc, row) => acc + row.order_count, 0),
    orders_without_cost: rows.reduce((acc, row) => acc + row.orders_without_cost, 0),
    settled_usdt: sum('settled_usdt'),
    refunded_usdt: sum('refunded_usdt'),
    revenue_fees_usdt: sum('revenue_fees_usdt'),
    // Collected for the state: reported on its own, part of neither revenue nor margin.
    tax_usdt: sum('tax_usdt'),
    discount_usdt: sum('discount_usdt'),
    cost_usdt: sum('cost_usdt'),
    margin_usdt: sum('margin_usdt'),
  };
};

/** A loss reads red; the minus sign stays, so it never hangs on colour alone. */
export const isNegative = (value: string | null | undefined) => !!value && Number(value) < 0;

export const marginLabel = (
  row: Pick<GiftCardMarginItemOutputDTOV1, 'brand_name' | 'country_code'>
) => `${row.brand_name} · ${row.country_code}`;

const MAX_FILLED_DAYS = 400;

/**
 * Every day of the period, quiet ones as zero: the axis shows real time, so one busy day
 * is one thin bar among thirty, not a block across the whole chart.
 */
export const fillDays = (rows: DayRow[], start: Dayjs, end: Dayjs): DayRow[] => {
  const byDay = new Map(rows.map((row) => [row.day, row]));
  const days: DayRow[] = [];
  for (
    let day = start.startOf('day');
    !day.isAfter(end, 'day') && days.length < MAX_FILLED_DAYS;
    day = day.add(1, 'day')
  ) {
    const key = day.format('YYYY-MM-DD');
    days.push(byDay.get(key) ?? { day: key, total: 0, counts: {}, series: emptySeries() });
    byDay.delete(key);
  }
  // A day the server buckets outside the range (time zones) still counts.
  return [...days, ...byDay.values()].sort((a, b) => a.day.localeCompare(b.day));
};
