import type {
  CurrencyMeta,
  CurrencyType,
  InventoryDashboardOutputDTOV1,
  InventoryDashboardRowOutputDTOV1,
} from '@/api/generated/api';

import { formatAmountByCurrency, normalizeAndTrimDecimal } from '@/utils/number';

import {
  type InventoryEnforcementMode,
  type InventoryState,
} from '@/types/inventory-movement.types';

export interface MappedInventoryDashboardRow {
  configId: string;
  providerName: string;
  currencyType: CurrencyType;
  currentBalance: string;
  desiredBalance: string;
  delta: string;
  deviationPercent: string | null;
  enforcementMode: InventoryEnforcementMode;
  trackMovements: boolean;
  warnDeviationPercent: string | null;
  alertDeviationPercent: string | null;
  state: InventoryState;
  currencyMeta: CurrencyMeta | null;
}

export const mapInventoryDashboardRow = (
  row: InventoryDashboardRowOutputDTOV1
): MappedInventoryDashboardRow => ({
  configId: row.otc_provider_inventory_config_uuid,
  providerName: row.provider_name,
  currencyType: row.currency_type,
  // Money values are formatted at the mapper boundary (rial → toman for IRR,
  // currency precision otherwise) so the view renders them as-is. The IRR
  // conversion keys off the always-present currency code, not the nullable meta.
  currentBalance: formatAmountByCurrency(row.current_balance, row.currency_type, row.currency_meta),
  desiredBalance: formatAmountByCurrency(row.desired_balance, row.currency_type, row.currency_meta),
  delta: formatAmountByCurrency(row.delta, row.currency_type, row.currency_meta),
  deviationPercent: row.deviation_percent,
  enforcementMode: row.enforcement_mode as InventoryEnforcementMode,
  trackMovements: row.track_movements,
  warnDeviationPercent: normalizeAndTrimDecimal(row.warn_deviation_percent),
  alertDeviationPercent: normalizeAndTrimDecimal(row.alert_deviation_percent),
  state: row.state as InventoryState,
  currencyMeta: row.currency_meta,
});

export interface MappedInventoryDashboard {
  rows: MappedInventoryDashboardRow[];
  generatedAt: string;
}

export const mapInventoryDashboard = (
  data: InventoryDashboardOutputDTOV1
): MappedInventoryDashboard => ({
  rows: data.rows.map(mapInventoryDashboardRow),
  generatedAt: data.generated_at,
});
