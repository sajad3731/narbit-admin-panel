import type {
  CurrencyMeta,
  OTCProviderInventoryConfigOutputDTOV1,
  SearchOtcProviderInventoryConfigsApiV1AdminOtcProviderInventoryConfigsGetParams,
} from 'src/api/generated/api';

import { tablePageCorrection } from 'src/utils/table';

import { type InventoryEnforcementMode } from '../../../types/inventory-movement.types';

export interface MappedSearchInventoryConfigsInput {
  page?: number;
  rowsPerPage?: number;
  providerName?: string | null;
  currencyType?: string | null;
  includeArchived?: boolean;
}

export const mapSearchInventoryConfigsInput = (
  input: MappedSearchInventoryConfigsInput
): SearchOtcProviderInventoryConfigsApiV1AdminOtcProviderInventoryConfigsGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  provider_name: input.providerName ?? null,
  currency_type: input.currencyType ?? null,
  include_archived: input.includeArchived,
});

const ENFORCEMENT_VALUES = new Set<InventoryEnforcementMode>(['ALERT_ONLY', 'BLOCK_ON_EMPTY']);

const coerceEnforcement = (value: string): InventoryEnforcementMode =>
  ENFORCEMENT_VALUES.has(value as InventoryEnforcementMode)
    ? (value as InventoryEnforcementMode)
    : 'ALERT_ONLY';

export interface MappedInventoryConfig {
  id: string;
  providerName: string;
  currencyType: string;
  desiredBalance: string;
  trackMovements: boolean;
  enforcementMode: InventoryEnforcementMode;
  warnDeviationPercent: string | null;
  alertDeviationPercent: string | null;
  isArchived: boolean;
  originUuid: string | null;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
  currencyMeta: CurrencyMeta | null;
}

export const mapInventoryConfig = (
  row: OTCProviderInventoryConfigOutputDTOV1
): MappedInventoryConfig => ({
  id: row.otc_provider_inventory_config_uuid,
  providerName: row.provider_name,
  currencyType: row.currency_type,
  desiredBalance: row.desired_balance,
  trackMovements: row.track_movements,
  enforcementMode: coerceEnforcement(row.enforcement_mode),
  warnDeviationPercent: row.warn_deviation_percent,
  alertDeviationPercent: row.alert_deviation_percent,
  isArchived: row.is_archived,
  originUuid: row.origin_uuid,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  createdByAdmin: row.created_by_admin,
  updatedByAdmin: row.updated_by_admin,
  currencyMeta: row.currency_meta,
});
