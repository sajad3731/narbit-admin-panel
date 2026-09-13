import type { ManualCompleteTradeRestInputDTOV1, OTCTradeOutputDTOV1 } from '@/api/generated/api';

import { toRialByCurrency } from '@/utils/number';

//-------------------------------------------------------------------------

/**
 * The completion body plus what its conversion needs: the path's trade uuid and
 * the trade's side and currencies. Every amount is entered in the unit the trade
 * detail shows it in, so an IRR figure is toman.
 */
export type MappedCompleteOtcTradeInput = ManualCompleteTradeRestInputDTOV1 &
  Pick<OTCTradeOutputDTOV1, 'otc_trade_uuid' | 'side_type' | 'base_currency' | 'quote_currency'>;

/**
 * Form → `POST /admin/otc/trades/{uuid}/complete` body. Each field goes back in
 * the currency `mapOtcTradeDetail` reads it in — price and provider fee in the
 * quote, output in the base for a BUY and the quote for a SELL. An IRR amount
 * entered as toman leaves as rial; a crypto/USDT amount passes through with its
 * decimals untouched.
 */
export const mapCompleteOtcTradeInput = ({
  otc_trade_uuid,
  side_type,
  base_currency,
  quote_currency,
  ...body
}: MappedCompleteOtcTradeInput): ManualCompleteTradeRestInputDTOV1 => ({
  ...body,
  output_amount: toRialByCurrency(
    body.output_amount,
    side_type === 'BUY' ? base_currency : quote_currency
  ),
  executed_price: toRialByCurrency(body.executed_price, quote_currency),
  provider_fee_amount: toRialByCurrency(body.provider_fee_amount, quote_currency),
});
