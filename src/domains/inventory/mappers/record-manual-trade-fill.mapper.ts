import type { RecordManualTradeFillRestInputDTOV1 } from '@/api/generated/api';

import { toRialByCurrency } from '@/utils/number';

/**
 * The form holds a trade fill in display units: the amount in the base
 * currency's own unit (toman for IRR) and the unit price in toman — the quote is
 * always IRR. The endpoint takes rial for both.
 */
export const mapRecordManualTradeFillInput = (
  input: RecordManualTradeFillRestInputDTOV1
): RecordManualTradeFillRestInputDTOV1 => ({
  ...input,
  amount: toRialByCurrency(input.amount, input.base_currency_type),
  unit_price: toRialByCurrency(input.unit_price, input.quote_currency_type),
  notes: input.notes || null,
});
