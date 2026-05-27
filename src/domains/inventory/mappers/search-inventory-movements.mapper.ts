import type {
  CurrencyMeta,
  OTCProviderInventoryMovementOutputDTOV1,
  SearchOtcProviderInventoryMovementsApiV1AdminOtcProviderInventoryMovementsGetParams,
} from 'src/api/generated/api';

import { tablePageCorrection } from 'src/utils/table-utils';

import { type InventoryMovementType } from '../types';

export interface MappedSearchInventoryMovementsInput {
  page?: number;
  rowsPerPage?: number;
  providerName?: string | null;
  currencyType?: string | null;
  movementType?: InventoryMovementType | null;
  referenceUuid?: string | null;
  from?: string | null;
  to?: string | null;
}

export const mapSearchInventoryMovementsInput = (
  input: MappedSearchInventoryMovementsInput
): SearchOtcProviderInventoryMovementsApiV1AdminOtcProviderInventoryMovementsGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  provider_name: input.providerName ?? null,
  currency_type: input.currencyType ?? null,
  movement_type: input.movementType ?? null,
  reference_uuid: input.referenceUuid ?? null,
  date_from: input.from ?? null,
  date_to: input.to ?? null,
});

const MOVEMENT_VALUES = new Set<InventoryMovementType>([
  'TRADE_FILL',
  'REBALANCE_TOPUP',
  'REBALANCE_WITHDRAWAL',
  'INITIAL_SEED',
  'CORRECTION',
]);

const coerceMovementType = (value: string): InventoryMovementType =>
  MOVEMENT_VALUES.has(value as InventoryMovementType)
    ? (value as InventoryMovementType)
    : 'CORRECTION';

export interface MappedInventoryMovement {
  id: string;
  providerName: string;
  currencyType: string;
  signedAmount: string;
  movementType: InventoryMovementType;
  unitPrice: string | null;
  referenceType: string | null;
  referenceUuid: string | null;
  createdByAdmin: string | null;
  notes: string | null;
  createdAt: string;
  currencyMeta: CurrencyMeta | null;
}

export const mapInventoryMovement = (
  row: OTCProviderInventoryMovementOutputDTOV1
): MappedInventoryMovement => ({
  id: row.otc_provider_inventory_movement_uuid,
  providerName: row.provider_name,
  currencyType: row.currency_type,
  signedAmount: row.signed_amount,
  movementType: coerceMovementType(row.movement_type),
  unitPrice: row.unit_price,
  referenceType: row.reference_type,
  referenceUuid: row.reference_uuid,
  createdByAdmin: row.created_by_admin,
  notes: row.notes,
  createdAt: row.created_at,
  currencyMeta: row.currency_meta,
});
