import type {
  CurrencyMeta,
  InventoryDashboardOutputDTOV1,
  InventoryDashboardRowOutputDTOV1,
} from 'src/api/generated/api';

import {
  type InventoryState,
  type InventoryMovementType,
  type InventoryEnforcementMode,
} from '../../../types/inventory-movement.types';

export interface MappedInventoryDashboardRow {
  configId: string;
  providerName: string;
  currencyType: string;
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

const STATE_VALUES = new Set<InventoryState>(['OK', 'WARN', 'ALERT', 'NEGATIVE']);
const ENFORCEMENT_VALUES = new Set<InventoryEnforcementMode>(['ALERT_ONLY', 'BLOCK_ON_EMPTY']);

const coerceState = (value: string): InventoryState =>
  STATE_VALUES.has(value as InventoryState) ? (value as InventoryState) : 'OK';

const coerceEnforcement = (value: string): InventoryEnforcementMode =>
  ENFORCEMENT_VALUES.has(value as InventoryEnforcementMode)
    ? (value as InventoryEnforcementMode)
    : 'ALERT_ONLY';

export const mapInventoryDashboardRow = (
  row: InventoryDashboardRowOutputDTOV1
): MappedInventoryDashboardRow => ({
  configId: row.otc_provider_inventory_config_uuid,
  providerName: row.provider_name,
  currencyType: row.currency_type,
  currentBalance: row.current_balance,
  desiredBalance: row.desired_balance,
  delta: row.delta,
  deviationPercent: row.deviation_percent,
  enforcementMode: coerceEnforcement(row.enforcement_mode),
  trackMovements: row.track_movements,
  warnDeviationPercent: row.warn_deviation_percent,
  alertDeviationPercent: row.alert_deviation_percent,
  state: coerceState(row.state),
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

// re-export for callers that want the canonical movement type list nearby
export type { InventoryMovementType };
