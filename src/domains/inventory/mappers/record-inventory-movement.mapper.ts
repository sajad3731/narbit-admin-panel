import type { CurrencyType, RecordInventoryMovementRestInputDTOV1 } from 'src/api/generated/api';

import { tomanToRial, toRialByCurrency } from 'src/utils/number';

export interface MappedRecordInventoryMovementInput {
  providerName: string;
  currencyType: CurrencyType;
  amount: number | string;
  unitPrice?: number | string | null;
  notes?: string | null;
}

export const mapRecordInventoryMovementInput = (
  input: MappedRecordInventoryMovementInput
): RecordInventoryMovementRestInputDTOV1 => ({
  provider_name: input.providerName,
  currency_type: input.currencyType,
  amount: toRialByCurrency(input.amount, input.currencyType),
  unit_price: input.unitPrice ? tomanToRial(input.unitPrice) : null,
  notes: input.notes ?? null,
});
