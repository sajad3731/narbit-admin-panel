import type {
  InventoryDigestOutputDTOV1,
  InventoryDigestRowOutputDTOV1,
  GetInventoryDigestApiV1AdminOtcInventoryDigestGetParams,
} from 'src/api/generated/api';

import { rialToToman } from 'src/utils/number';

export interface MappedInventoryDigestInput {
  from: string;
  to: string;
}

export const mapInventoryDigestInput = (
  input: MappedInventoryDigestInput
): GetInventoryDigestApiV1AdminOtcInventoryDigestGetParams => ({
  period_from: input.from,
  period_to: input.to,
});

export interface MappedInventoryDigestRow {
  providerName: string;
  currencyType: string;
  movementCount: number;
  netSignedAmount: string;
  tradeFillCount: number;
  rebalanceTopupCount: number;
  rebalanceWithdrawalCount: number;
  correctionCount: number;
}

export const mapInventoryDigestRow = (
  row: InventoryDigestRowOutputDTOV1
): MappedInventoryDigestRow => ({
  providerName: row.provider_name,
  currencyType: row.currency_type,
  movementCount: row.movement_count,
  // net_signed_amount is rial for IRR inventories; convert to toman at the boundary.
  netSignedAmount:
    row.currency_type === 'IRR' ? rialToToman(row.net_signed_amount) : row.net_signed_amount,
  tradeFillCount: row.trade_fill_count,
  rebalanceTopupCount: row.rebalance_topup_count,
  rebalanceWithdrawalCount: row.rebalance_withdrawal_count,
  correctionCount: row.correction_count,
});

export interface MappedInventoryDigest {
  periodFrom: string;
  periodTo: string;
  rows: MappedInventoryDigestRow[];
}

export const mapInventoryDigest = (data: InventoryDigestOutputDTOV1): MappedInventoryDigest => ({
  periodFrom: data.period_from,
  periodTo: data.period_to,
  rows: data.rows.map(mapInventoryDigestRow),
});
