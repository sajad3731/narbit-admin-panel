import type { SortDirection } from '@mui/material/TableCell';
import type {
  CurrencyType,
  OTCMarketConfigOutputDTOV1,
  OTCMarketStatusType,
  SearchOTCMarketConfigsSortColumnsType,
  OtcSearchOtcMarketConfigsParams,
  StrategyType,
} from '@/api/generated/api';

import { formatWithPrecision, normalizeAndTrimDecimal, percent } from '@/utils/number';
import { sortOrderCorrection, tablePageCorrection } from '@/utils/table';

// ----------------------------------------------------------------------------- //

const searchMarketConfigsSortMapper: Partial<
  Record<string, Partial<SearchOTCMarketConfigsSortColumnsType>>
> = {
  createdAt: 'created_at',
  updatedAt: 'updated_at',
};

// ----------------------------------------------------------------------------- //

export interface MappedSearchMarketConfigsInput {
  page?: number;
  rowsPerPage?: number;
  orderBy?: string;
  order?: SortDirection;
  baseCurrency?: CurrencyType | null;
  quoteCurrency?: CurrencyType | null;
  strategy?: StrategyType;
  status?: OTCMarketStatusType;
  isArchived?: boolean;
}

export const mapSearchMarketConfigsInput = (
  input: MappedSearchMarketConfigsInput
): OtcSearchOtcMarketConfigsParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  sort_column: input.orderBy ? searchMarketConfigsSortMapper[input.orderBy] : undefined,
  sort_order: input.order !== undefined ? sortOrderCorrection(input.order, true) : undefined,
  base_currency: input.baseCurrency,
  quote_currency: input.quoteCurrency,
  strategy_type: input.strategy,
  status_type: input.status,
  include_archived: input.isArchived,
});

// ----------------------------------------------------------------------------- //

export type MappedSearchMarketConfigs = ReturnType<typeof mapSearchMarketConfigs>;

export const mapSearchMarketConfigs = (config: OTCMarketConfigOutputDTOV1) => {
  const isQuoteRial = config.quote_currency_type === 'IRR';

  // The order values are in the quote currency, so the precision comes from that
  // currency's own meta, which travels with the row. Passing the currency *code*
  // only happened to work for IRR/USDT/USDC; every other quote currency read as
  // "zero decimals" and lost its fraction. Rial keeps the code shorthand because
  // it also carries the rial→toman conversion, and the type is always present
  // where the meta is nullable.
  const formatQuoteAmount = (value: string) =>
    formatWithPrecision(value, isQuoteRial ? 'IRR' : config.quote_currency_meta?.precision);

  return {
    id: config.otc_market_config_uuid,
    baseCurrency: config.base_currency_type,
    quoteCurrency: config.quote_currency_type,
    strategy: config.strategy_type,
    status: config.status_type,
    priceTickSize: normalizeAndTrimDecimal(config.price_tick_size),
    quoteAmountTickSize: normalizeAndTrimDecimal(config.quote_amount_tick_size),
    baseAmountTickSize: normalizeAndTrimDecimal(config.base_amount_tick_size),
    maxOrderAttemptCount: config.max_order_attempt_count.toString(),
    minOrderValue: formatQuoteAmount(config.min_order_value),
    maxOrderValue: formatQuoteAmount(config.max_order_value),
    spreadRate: percent(config.spread_rate, undefined, true),
    priceValidity: config.price_validity_seconds ? config.price_validity_seconds.toString() : '',
    displayPosition: config.display_position ? config.display_position.toString() : '',
    isArchived: config.is_archived,
    originId: config.origin_uuid,
    createdAt: config.created_at,
    updatedAt: config.updated_at,
    createdByAdmin: config.created_by_admin,
    updatedByAdmin: config.updated_by_admin,
    baseCurrencyData: config.base_currency_meta,
    quoteCurrencyData: config.quote_currency_meta,
  };
};
