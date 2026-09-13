import type { RecordInventoryMovementRestInputDTOV1 } from '@/api/generated/api';

import { tomanToRial, toRialByCurrency } from '@/utils/number';

/**
 * The form holds a movement in display units: the amount in toman for IRR (in
 * its own unit otherwise) and the unit price in toman. The endpoint takes rial
 * for both — unit prices are rial whatever the currency.
 */
export const mapRecordInventoryMovementInput = (
  input: RecordInventoryMovementRestInputDTOV1
): RecordInventoryMovementRestInputDTOV1 => ({
  ...input,
  amount: toRialByCurrency(input.amount, input.currency_type),
  unit_price: input.unit_price ? tomanToRial(input.unit_price) : null,
  notes: input.notes || null,
});
