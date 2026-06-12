import type { RecordInventoryMovementRestInputDTOV1 } from 'src/api/generated/api';

import { tomanToRial, toRialByCurrency } from 'src/utils/number';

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
  // `amount` is denominated in the inventory currency → toman→rial only for IRR.
  amount: toRialByCurrency(input.amount, input.currencyType),
  // `unit_price` is always rial → always toman→rial.
  unit_price: input.unitPrice ? tomanToRial(input.unitPrice) : null,
  notes: input.notes ?? null,
});
