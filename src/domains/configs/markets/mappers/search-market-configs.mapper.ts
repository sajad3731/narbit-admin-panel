import type {
  StrategyType,
  CurrencyMeta,
  OTCMarketStatusType,
  OTCMarketConfigOutputDTOV1,
  SearchOtcMarketConfigsApiV1AdminOtcMarketConfigsGetParams,
} from 'src/api/generated/api';

import { tablePageCorrection } from 'src/utils/table-utils';

// ----------------------------------------------------------------------------- //

export interface MappedSearchMarketConfigsInput {
  page?: number;
  rowsPerPage?: number;
  type?: string | null;
  strategy?: StrategyType;
  status?: OTCMarketStatusType;
  isArchived?: boolean;
}

export const mapSearchMarketConfigsInput = (
  input: MappedSearchMarketConfigsInput
): SearchOtcMarketConfigsApiV1AdminOtcMarketConfigsGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  market_type: input.type,
  strategy_type: input.strategy,
  status_type: input.status,
  include_archived: input.isArchived,
});

// ----------------------------------------------------------------------------- //

export interface MappedSearchMarketConfigs {
  id: string;
  type: string;
  strategy: StrategyType;
  status: OTCMarketStatusType;
  priceTickSize: string;
  quoteAmountTickSize: string;
  baseAmountTickSize: string;
  maxOrderCount: number;
  minOrder: string;
  maxOrder: string;
  minPriceDeviationPct: string;
  maxPriceDeviationPct: string;
  spreadRate: string;
  priceValidity: number;
  displayPosition: number;
  isArchived: boolean;
  originId: string | null;
  createdAt: string;
  updatedAt: string;
  createdByAdmin: string | null;
  updatedByAdmin: string | null;
  readonly baseCurrency: CurrencyMeta | null;
  readonly quoteCurrency: CurrencyMeta | null;
}

export const mapSearchMarketConfigs = (
  config: OTCMarketConfigOutputDTOV1
): MappedSearchMarketConfigs => ({
  id: config.otc_market_config_uuid,
  type: config.market_type,
  strategy: config.strategy_type,
  status: config.status_type,
  priceTickSize: config.price_tick_size,
  quoteAmountTickSize: config.quote_amount_tick_size,
  baseAmountTickSize: config.base_amount_tick_size,
  maxOrderCount: config.max_order_attempt_count,
  minOrder: config.min_order_value,
  maxOrder: config.max_order_value,
  minPriceDeviationPct: config.min_price_deviation_pct,
  maxPriceDeviationPct: config.max_price_deviation_pct,
  spreadRate: config.spread_rate,
  priceValidity: config.price_validity_seconds,
  displayPosition: config.display_position,
  isArchived: config.is_archived,
  originId: config.origin_uuid,
  createdAt: config.created_at,
  updatedAt: config.updated_at,
  createdByAdmin: config.created_by_admin,
  updatedByAdmin: config.updated_by_admin,
  baseCurrency: config.base_currency_meta,
  quoteCurrency: config.quote_currency_meta,
});
