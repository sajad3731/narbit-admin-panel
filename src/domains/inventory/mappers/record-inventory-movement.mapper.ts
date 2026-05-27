import type { RecordInventoryMovementRestInputDTOV1 } from 'src/api/generated/api';

export interface MappedRecordInventoryMovementInput {
  providerName: string;
  currencyType: string;
  amount: number | string;
  unitPrice?: number | string | null;
  notes?: string | null;
}

export const mapRecordInventoryMovementInput = (
  input: MappedRecordInventoryMovementInput
): RecordInventoryMovementRestInputDTOV1 => ({
  provider_name: input.providerName,
  currency_type: input.currencyType,
  amount: input.amount,
  unit_price: input.unitPrice ?? null,
  notes: input.notes ?? null,
});
