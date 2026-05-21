import type {
  CurrencyType,
  CreateOTCMarketConfigRestInputDTOV1,
  NarbitDomainLibModelsTypesOtcTypesStrategyType,
} from 'src/api/generated/api';

// ================================================================= //

export interface MappedCreateMarketConfigsInput {
  baseCurrency: CurrencyType;
  quoteCurrency: CurrencyType;
  strategy: NarbitDomainLibModelsTypesOtcTypesStrategyType;
  isActive: boolean;
  priceTickSize: number | string;
  quoteAmountTickSize: number | string;
  baseAmountTickSize: number | string;
  maxOrderAttemptCount?: number;
  minOrderValue: number | string;
  maxOrderValue: number | string;
  minPrice: number | string;
  maxPrice: number | string;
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
  status_type: input.isActive ? 'ACTIVE' : ('INACTIVE' as any),
  price_tick_size: input.priceTickSize,
  quote_amount_tick_size: input.quoteAmountTickSize,
  base_amount_tick_size: input.baseAmountTickSize,
  max_order_attempt_count: input.maxOrderAttemptCount,
  min_order_value: input.minOrderValue,
  max_order_value: input.maxOrderValue,
  // min_price_deviation_pct: input.minPrice,
  // max_price_deviation_pct: input.maxPrice,
  spread_rate: input.spreadRate,
  price_validity_seconds: input.priceValidity,
  display_position: input.displayPosition,
});
