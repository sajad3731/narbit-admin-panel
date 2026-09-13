import type {
  InventoryPnlRowOutputDTOV1,
  InventoryPnlReportOutputDTOV1,
  OtcGetInventoryPnlReportParams,
} from '@/api/generated/api';

import { isIrrCurrency, rialToToman } from '@/utils/number';

export interface MappedInventoryPnlInput {
  from: string;
  to: string;
}

export const mapInventoryPnlInput = (
  input: MappedInventoryPnlInput
): OtcGetInventoryPnlReportParams => ({
  period_from: input.from,
  period_to: input.to,
});

export interface MappedInventoryPnlRow {
  providerName: string;
  currencyType: string;
  tradeFillVolume: string;
  tradeFillVolumeSigned: string;
  bookedAvgUnitPrice: string | null;
  rebalanceVolume: string;
  rebalanceVolumeSigned: string;
  realizedAvgUnitPrice: string | null;
  variancePerUnit: string | null;
  totalVariance: string | null;
}

export const mapInventoryPnlRow = (row: InventoryPnlRowOutputDTOV1): MappedInventoryPnlRow => {
  // Volumes are in the row's own currency. An IRR row drops to whole toman like
  // every other rial figure; a crypto/USDT row carries no meta here, so its
  // volumes stay exactly as the backend sent them — no precision guess that could
  // cut real decimals. Unit prices and variances are always rial, so they are
  // converted to toman at the mapper boundary — matching the movements list.
  const volume = (value: string) => (isIrrCurrency(row.currency_type) ? rialToToman(value) : value);

  return {
    providerName: row.provider_name,
    currencyType: row.currency_type,
    tradeFillVolume: volume(row.trade_fill_volume),
    tradeFillVolumeSigned: volume(row.trade_fill_volume_signed),
    bookedAvgUnitPrice: rialToToman(row.booked_avg_unit_price),
    rebalanceVolume: volume(row.rebalance_volume),
    rebalanceVolumeSigned: volume(row.rebalance_volume_signed),
    realizedAvgUnitPrice: rialToToman(row.realized_avg_unit_price),
    variancePerUnit: rialToToman(row.variance_per_unit),
    totalVariance: rialToToman(row.total_variance),
  };
};

export interface MappedInventoryPnl {
  periodFrom: string;
  periodTo: string;
  rows: MappedInventoryPnlRow[];
}

export const mapInventoryPnl = (data: InventoryPnlReportOutputDTOV1): MappedInventoryPnl => ({
  periodFrom: data.period_from,
  periodTo: data.period_to,
  rows: data.rows.map(mapInventoryPnlRow),
});
