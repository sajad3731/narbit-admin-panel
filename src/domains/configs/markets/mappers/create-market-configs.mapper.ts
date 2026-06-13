import type {
  CurrencyType,
  StrategyType,
  OTCMarketStatusType,
  CreateOTCMarketConfigRestInputDTOV1,
} from 'src/api/generated/api';
import { percent, toRialByCurrency } from 'src/utils/number';

// ================================================================= //

export interface MappedCreateMarketConfigsInput {
  baseCurrency: CurrencyType;
  quoteCurrency: CurrencyType;
  strategy: StrategyType;
  status: OTCMarketStatusType;
  priceTickSize: number | string;
  quoteAmountTickSize: number | string;
  baseAmountTickSize: number | string;
  maxOrderAttemptCount?: number;
  minOrderValue: string;
  maxOrderValue: string;
  spreadRate: number | string;
  priceValidity: number;
  displayPosition: number;
}

export const mapCreateMarketConfigsInput = (
  input: MappedCreateMarketConfigsInput
): CreateOTCMarketConfigRestInputDTOV1 => ({
  base_currency_type: input.baseCurrency,
  quote_currency_type: input.quoteCurrency,
  strategy_type: input.strategy,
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
