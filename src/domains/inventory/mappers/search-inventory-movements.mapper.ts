import type {
  CurrencyMeta,
  CurrencyType,
  OTCProviderInventoryMovementOutputDTOV1,
  SearchOtcProviderInventoryMovementsApiV1AdminOtcProviderInventoryMovementsGetParams,
} from 'src/api/generated/api';

import { tablePageCorrection } from 'src/utils/table';

import type { InventoryMovementType } from 'src/types/inventory-movement.types';
import { formatByCurrenciesMeta, rialToToman } from 'src/utils/number';

export interface MappedSearchInventoryMovementsInput {
  page?: number;
  rowsPerPage?: number;
  providerName?: string | null;
  currencyType?: CurrencyType | null;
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

export interface MappedInventoryMovement {
  id: string;
  providerName: string;
  currencyType: CurrencyType;
  signedAmount: string;
  movementType: InventoryMovementType;
  unitPrice: string | null;
  referenceType: string | null;
  referenceUuid: string | null;
  createdByAdmin: string | null;
  notes: string | null;
  createdAt: string;
  currencyMeta: CurrencyMeta | null;
  isRial: boolean;
}

export const mapInventoryMovement = (
  row: OTCProviderInventoryMovementOutputDTOV1
): MappedInventoryMovement => ({
  id: row.otc_provider_inventory_movement_uuid,
  providerName: row.provider_name,
  currencyType: row.currency_type as CurrencyType,
  signedAmount: formatByCurrenciesMeta(row.signed_amount, row.currency_meta),
  movementType: row.movement_type as InventoryMovementType,
  unitPrice: rialToToman(row.unit_price),
  referenceType: row.reference_type,
  referenceUuid: row.reference_uuid,
  createdByAdmin: row.created_by_admin,
  notes: row.notes,
  createdAt: row.created_at,
  currencyMeta: row.currency_meta,
  isRial: row.currency_type === 'IRR',
});
