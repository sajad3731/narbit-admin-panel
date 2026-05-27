import type {
  CurrencyMeta,
  CurrencyType,
  StrategyType,
  OTCMarketStatusType,
  OTCMarketConfigOutputDTOV1,
  UpdateOTCMarketConfigRestInputDTOV1,
} from 'src/api/generated/api';

import { tomanToRialString } from 'src/utils/money-api';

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
  min_order_value: tomanToRialString(input.minOrderValue, { returnNullOnEmpty: false })!,
  max_order_value: tomanToRialString(input.maxOrderValue, { returnNullOnEmpty: false })!,
  spread_rate: input.spreadRate,
  price_validity_seconds: input.priceValidity,
  display_position: input.displayPosition,
});

// ================================================================= //

export interface MappedCreateFeature {
  id: string;
  baseCurrency: CurrencyType;
  quoteCurrency: CurrencyType;
  strategy: StrategyType;
  status: OTCMarketStatusType;
  priceTickSize: string;
  quoteAmountTickSize: string;
  baseAmountTickSize: string;
  maxOrderAttemptCount: number;
  minOrderValue: string;
  maxOrderValue: string;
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
