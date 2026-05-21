import type {
  CurrencyMeta,
  CurrencyType,
  OTCMarketStatusType,
  OTCMarketConfigOutputDTOV1,
  UpdateOTCMarketConfigRestInputDTOV1,
  NarbitDomainLibModelsTypesOtcTypesStrategyType,
} from 'src/api/generated/api';

// ================================================================= //

export interface MappedUpdateMarketConfigsInput {
  id: string;
  // baseCurrency: CurrencyType;
  // quoteCurrency: CurrencyType;
  // strategy: NarbitDomainLibModelsTypesOtcTypesStrategyType;
  isActive: boolean;
  priceTickSize: number | string;
  quoteAmountTickSize: number | string;
  baseAmountTickSize: number | string;
  maxOrderAttemptCount: number;
  minOrderValue: number | string;
  maxOrderValue: number | string;
  minPrice: number | string;
  maxPrice: number | string;
  spreadRate: number | string;
  priceValidity: number;
  displayPosition: number;
}

export const mapUpdateMarketConfigsInput = (
  input: MappedUpdateMarketConfigsInput
): UpdateOTCMarketConfigRestInputDTOV1 & { id: string } => ({
  id: input.id,
  status_type: input.isActive ? 'ACTIVE' : ('INACTIVE' as any),
  price_tick_size: input.priceTickSize,
  quote_amount_tick_size: input.quoteAmountTickSize,
  base_amount_tick_size: input.baseAmountTickSize,
  max_order_attempt_count: input.maxOrderAttemptCount,
  min_order_value: input.minOrderValue,
  max_order_value: input.maxOrderValue,
  min_price_deviation_pct: input.minPrice,
  max_price_deviation_pct: input.maxPrice,
  spread_rate: input.spreadRate,
  price_validity_seconds: input.priceValidity,
  display_position: input.displayPosition,
});

// ================================================================= //

export interface MappedCreateFeature {
  id: string;
  baseCurrency: CurrencyType;
  quoteCurrency: CurrencyType;
  strategy: NarbitDomainLibModelsTypesOtcTypesStrategyType;
  status: OTCMarketStatusType;
  priceTickSize: string;
  quoteAmountTickSize: string;
  baseAmountTickSize: string;
  maxOrderAttemptCount: number;
  minOrderValue: string;
  maxOrderValue: string;
  // minPrice: string;
  // maxPrice: string;
  spreadRate: string;
  priceValidity: number;
  displayPosition: number;
  isArchived: boolean;
  originId: string | null;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
  readonly baseCurrencyData: CurrencyMeta | null;
  readonly quoteCurrencyData: CurrencyMeta | null;
}

export const mapCreateFeature = (config: OTCMarketConfigOutputDTOV1): MappedCreateFeature => ({
  id: config.otc_market_config_uuid,
  baseCurrency: config.base_currency_type,
  quoteCurrency: config.quote_currency_type,
  strategy: config.strategy_type,
  status: config.status_type,
  priceTickSize: config.price_tick_size,
  quoteAmountTickSize: config.quote_amount_tick_size,
  baseAmountTickSize: config.base_amount_tick_size,
  maxOrderAttemptCount: config.max_order_attempt_count,
  minOrderValue: config.min_order_value,
  maxOrderValue: config.max_order_value,
  // minPrice: config.min_price_deviation_pct,
  // maxPrice: config.max_price_deviation_pct,
  spreadRate: config.spread_rate,
  priceValidity: config.price_validity_seconds,
  displayPosition: config.display_position,
  isArchived: config.is_archived,
  originId: config.origin_uuid,
  createdAt: config.created_at,
  updatedAt: config.updated_at,
  createdByAdmin: config.created_by_admin,
  updatedByAdmin: config.updated_by_admin,
  baseCurrencyData: config.base_currency_meta,
  quoteCurrencyData: config.quote_currency_meta,
});
