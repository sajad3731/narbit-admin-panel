import type { CreateManualTradeRestInputDTOV1 } from '@/api/generated/api';
import type { DateInput } from '@/utils/date';

import { addPhoneCountryPrefix, tomanToRial, toRialByCurrency } from '@/utils/number';

import { toApiDateTime } from '@/utils/date';

// ----------------------------------------------------------------------------- //

/**
 * The create body as the form holds it: the API's own keys, but in the units the
 * panel works in — phone as `09…`, any IRR amount as toman, and the trade date
 * as whatever the picker hands over.
 */
export interface MappedCreateManualTradeInput extends Omit<
  CreateManualTradeRestInputDTOV1,
  'occurred_at'
> {
  /** Whatever the picker holds — a dayjs, a Date, or nothing at all. */
  occurred_at?: DateInput;
}

export const mapCreateManualTradeInput = (
  input: MappedCreateManualTradeInput
): CreateManualTradeRestInputDTOV1 => ({
  ...input,
  // The field is required, so an unparsable number is handed over as typed and
  // left for the backend to reject rather than silently turned into null.
  phone_number: addPhoneCountryPrefix(input.phone_number) ?? input.phone_number,
  // Each amount goes back in the unit of its own currency: only IRR is entered
  // as toman and has to become rial again.
  base_amount: toRialByCurrency(input.base_amount, input.base_currency_type),
  quote_amount: toRialByCurrency(input.quote_amount, input.quote_currency_type),
  // The unit price is the base priced in the quote currency, so it follows the
  // quote side — the same side `mapManualTrade` formats it with.
  unit_price: toRialByCurrency(input.unit_price, input.quote_currency_type),
  // Always a rial value, whatever the traded currencies are.
  value_in_irr: tomanToRial(input.value_in_irr),
  // Required, and the form will not submit without it; an empty value is handed
  // over as such and left for the backend to reject.
  occurred_at: toApiDateTime(input.occurred_at) ?? '',
});
