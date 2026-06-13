import type {
  CurrencyType,
  OTCMarketStatusType,
  UpdateOTCMarketConfigRestInputDTOV1,
} from 'src/api/generated/api';

import { percent, toRialByCurrency } from 'src/utils/number';

// ================================================================= //

export interface MappedUpdateMarketConfigsInput {
  id: string;
  status: OTCMarketStatusType;
  priceTickSize: number | string;
  quoteAmountTickSize: number | string;
  baseAmountTickSize: number | string;
  maxOrderAttemptCount: number;
  minOrderValue: string;
  maxOrderValue: string;
  spreadRate: number | string;
  priceValidity: number;
  displayPosition: number;
  quoteCurrency: CurrencyType;
}

export const mapUpdateMarketConfigsInput = (
  input: MappedUpdateMarketConfigsInput
): UpdateOTCMarketConfigRestInputDTOV1 & { id: string } => ({
  id: input.id,
  status_type: input.status,
  price_tick_size: input.priceTickSize,
  quote_amount_tick_size: input.quoteAmountTickSize,
  base_amount_tick_size: input.baseAmountTickSize,
  max_order_attempt_count: input.maxOrderAttemptCount,
  // Form holds toman for IRR; convert to rial for the backend (others pass through).
  min_order_value: toRialByCurrency(input.minOrderValue, input.quoteCurrency),
  max_order_value: toRialByCurrency(input.maxOrderValue, input.quoteCurrency),
  spread_rate: percent(input.spreadRate),
  price_validity_seconds: input.priceValidity,
  display_position: input.displayPosition,
});
