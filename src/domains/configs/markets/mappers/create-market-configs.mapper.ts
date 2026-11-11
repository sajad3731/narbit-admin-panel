import type {
  CurrencyType,
  StrategyType,
  OTCMarketStatusType,
  CreateOTCMarketConfigRestInputDTOV1,
} from '@/api/generated/api';
import { percent, toRialByCurrency } from '@/utils/number';

import { toOptionalNumber } from './update-market-configs.mapper';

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
  is_limit_order_enabled?: boolean;
  limit_order_max_lifetime_days?: string;
  limit_trigger_confirm_ticks?: string;
  limit_price_max_distance_pct?: string;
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
  is_limit_order_enabled: input.is_limit_order_enabled,
  limit_order_max_lifetime_days: toOptionalNumber(input.limit_order_max_lifetime_days),
  limit_trigger_confirm_ticks: toOptionalNumber(input.limit_trigger_confirm_ticks),
  // Form holds a percent, the API a rate; an empty cap stays unsent.
  limit_price_max_distance_pct: input.limit_price_max_distance_pct
    ? percent(input.limit_price_max_distance_pct)
    : undefined,
});
