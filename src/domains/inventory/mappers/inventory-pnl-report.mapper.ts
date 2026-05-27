import type {
  InventoryPnlRowOutputDTOV1,
  InventoryPnlReportOutputDTOV1,
  GetInventoryPnlReportApiV1AdminOtcInventoryPnlReportGetParams,
} from 'src/api/generated/api';

export interface MappedInventoryPnlInput {
  from: string;
  to: string;
}

export const mapInventoryPnlInput = (
  input: MappedInventoryPnlInput
): GetInventoryPnlReportApiV1AdminOtcInventoryPnlReportGetParams => ({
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

export const mapInventoryPnlRow = (row: InventoryPnlRowOutputDTOV1): MappedInventoryPnlRow => ({
  providerName: row.provider_name,
  currencyType: row.currency_type,
  tradeFillVolume: row.trade_fill_volume,
  tradeFillVolumeSigned: row.trade_fill_volume_signed,
  bookedAvgUnitPrice: row.booked_avg_unit_price,
  rebalanceVolume: row.rebalance_volume,
  rebalanceVolumeSigned: row.rebalance_volume_signed,
  realizedAvgUnitPrice: row.realized_avg_unit_price,
  variancePerUnit: row.variance_per_unit,
  totalVariance: row.total_variance,
});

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
