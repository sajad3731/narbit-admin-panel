import type {
  OTCMarketStatusType,
  UpdateOTCMarketConfigRestInputDTOV1,
} from 'src/api/generated/api';

import { formatWithPrecision, percent } from 'src/utils/number';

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
  precision: string;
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
  min_order_value: formatWithPrecision(input.minOrderValue, input.precision),
  max_order_value: formatWithPrecision(input.maxOrderValue, input.precision),
  spread_rate: percent(input.spreadRate),
  price_validity_seconds: input.priceValidity,
  display_position: input.displayPosition,
});
