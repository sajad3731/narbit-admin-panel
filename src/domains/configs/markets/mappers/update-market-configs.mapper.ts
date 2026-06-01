import type {
  OTCMarketStatusType,
  UpdateOTCMarketConfigRestInputDTOV1,
} from 'src/api/generated/api';

import { tomanToRial } from 'src/utils/money-api';

// ================================================================= //

export interface MappedUpdateMarketConfigsInput {
  id: string;
  status: OTCMarketStatusType;
  priceTickSize: number | string;
  quoteAmountTickSize: number | string;
  baseAmountTickSize: number | string;
  maxOrderAttemptCount: number;
  minOrderValue: number | string;
  maxOrderValue: number | string;
  spreadRate: number | string;
  priceValidity: number;
  displayPosition: number;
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
  min_order_value: tomanToRial(input.minOrderValue),
  max_order_value: tomanToRial(input.maxOrderValue),
  spread_rate: input.spreadRate,
  price_validity_seconds: input.priceValidity,
  display_position: input.displayPosition,
});
