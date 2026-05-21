import type { SortDirection } from '@mui/material/TableCell';
import type {
  CurrencyMeta,
  CurrencyType,
  OTCMarketStatusType,
  OTCMarketConfigOutputDTOV1,
  SearchOTCMarketConfigsSortColumnsType,
  NarbitDomainLibModelsTypesOtcTypesStrategyType,
  SearchOtcMarketConfigsApiV1AdminOtcMarketConfigsGetParams,
} from 'src/api/generated/api';

import { sortOrderCorrection, tablePageCorrection } from 'src/utils/table-utils';

// ----------------------------------------------------------------------------- //

const searchMarketConfigsSortMapper: Partial<
  Record<Partial<keyof MappedSearchMarketConfigs>, Partial<SearchOTCMarketConfigsSortColumnsType>>
> = {
  createdAt: 'created_at',
  updatedAt: 'updated_at',
};

// ----------------------------------------------------------------------------- //

export interface MappedSearchMarketConfigsInput {
  page?: number;
  rowsPerPage?: number;
  orderBy?: keyof MappedSearchMarketConfigs;
  order?: SortDirection;
  baseCurrency?: string | null;
  strategy?: NarbitDomainLibModelsTypesOtcTypesStrategyType;
  status?: OTCMarketStatusType;
  isArchived?: boolean;
}

export const mapSearchMarketConfigsInput = (
  input: MappedSearchMarketConfigsInput
): SearchOtcMarketConfigsApiV1AdminOtcMarketConfigsGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  sort_column: input.orderBy ? searchMarketConfigsSortMapper[input.orderBy] : undefined,
  sort_order: input.order !== undefined ? sortOrderCorrection(input.order, true) : undefined,
  base_currency: input.baseCurrency,
  strategy_type: input.strategy,
  status_type: input.status,
  include_archived: input.isArchived,
});

// ----------------------------------------------------------------------------- //

export interface MappedSearchMarketConfigs {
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

export const mapSearchMarketConfigs = (
  config: OTCMarketConfigOutputDTOV1
): MappedSearchMarketConfigs => ({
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
