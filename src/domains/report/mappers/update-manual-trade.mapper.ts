import type { UpdateManualTradeRestInputDTOV1 } from '@/api/generated/api';
import type { DateInput } from '@/utils/date';

import { tomanToRial, toRialByCurrency } from '@/utils/number';

import { toApiDateTime, type WithCreatedAt } from './manual-trade-created-at';

// ----------------------------------------------------------------------------- //

/**
 * The patch body as the form holds it: the API's own keys, with any IRR amount
 * still in toman.
 *
 * An amount can only be converted when the currency it is denominated in is
 * known, so whenever `base_amount`, `quote_amount` or `unit_price` is sent, the
 * matching `*_currency_type` has to be sent with it — the backend needs the pair
 * to stay consistent anyway.
 */
export interface MappedUpdateManualTradeInput extends UpdateManualTradeRestInputDTOV1 {
  created_at?: DateInput;
}

export const mapUpdateManualTradeInput = (
  input: MappedUpdateManualTradeInput
): WithCreatedAt<UpdateManualTradeRestInputDTOV1> => ({
  ...input,
  // Only IRR is entered as toman and has to become rial again; every other
  // currency is already in its own unit. Untouched fields stay undefined and are
  // left out of the patch.
  base_amount: toRialByCurrency(input.base_amount, input.base_currency_type),
  quote_amount: toRialByCurrency(input.quote_amount, input.quote_currency_type),
  // The unit price is the base priced in the quote currency, so it follows the
  // quote side — the same side `mapManualTrade` formats it with.
  unit_price: toRialByCurrency(input.unit_price, input.quote_currency_type),
  // Always a rial value, whatever the traded currencies are.
  value_in_irr: tomanToRial(input.value_in_irr),
  created_at: toApiDateTime(input.created_at),
});
