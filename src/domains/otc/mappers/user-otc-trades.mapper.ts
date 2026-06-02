import type { SortDirection } from '@mui/material';
import type {
  CurrencyMeta,
  CurrencyType,
  OTCMarketStatusType,
  OTCTradeOutputDTOV1,
  OTCTradeStatusType,
  SearchOtcTradesApiV1AdminOtcTradesGetParams,
  StrategyType,
  TradeSideType,
} from 'src/api/generated/api';
import type { MappedCurrencies } from 'src/domains/currencies/mapper/currencies.mappers';

import { rialToToman, normalizeAndTrimDecimal } from 'src/utils/number';
import { sortOrderCorrection, tablePageCorrection } from 'src/utils/table';

//-------------------------------------------------------------------------

const orderByMapper: Partial<Record<string, 'created_at'>> = {
  createdAt: 'created_at',
};

export interface MappedUserOtcTradesInput {
  page?: number;
  rowsPerPage?: number;
  orderBy?: string;
  order?: SortDirection;
  id?: string | null;
  baseCurrency?: MappedCurrencies['baseCurrencies'][0] | null;
  quoteCurrency?: CurrencyType | null;
  side?: string | null;
  strategy?: StrategyType | null;
  status?: OTCMarketStatusType | null;
  isParent?: boolean | null;
  from?: string | null;
  to?: string | null;
}

export const mapTradesInput = (
  input: MappedUserOtcTradesInput
): SearchOtcTradesApiV1AdminOtcTradesGetParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  sort_column: input.orderBy ? orderByMapper[input.orderBy] : undefined,
  sort_order: input.order !== undefined ? sortOrderCorrection(input.order, true) : undefined,
  user_uuid: input.id,
  side_type: input.side,
  strategy_type: input.strategy,
  status_type: input.status,
  is_parent: input.isParent,
  date_from: input.from,
  date_to: input.to,
  base_currency: input.baseCurrency?.code as CurrencyType,
});

//-------------------------------------------------------------------------

export interface MappedUserOtcTrades {
  id: string;
  paymentCurrency?: string;
  paymentAmount: string | null;
  receivedCurrency?: string;
  receivedAmount: string | null;
  transactionType: TradeSideType;
  unitPrice: string;
  status: OTCTradeStatusType;
  date: string;
  isQuoteRial: boolean;
  isQuoteUsdt: boolean;
  readonly base_currency_meta: CurrencyMeta | null;
  readonly quote_currency_meta: CurrencyMeta | null;
  base_currency: string;
  quote_currency: string;
  strategy_type: StrategyType;
  fee_amount: string;
  paymentCode?: string;
  receivedCode?: string;
}

export const mapTrades = (trade: OTCTradeOutputDTOV1): MappedUserOtcTrades => {
  const isBuy = trade.side_type === 'BUY';

  const isQuoteUsdt = trade.quote_currency === 'USDT';
  const isQuoteRial = trade.quote_currency === 'IRR';

  // Helper: convert a quote-denominated value, applying toman conversion only for IRR
  const formatQuoteAmount = (value: string) =>
    isQuoteRial ? rialToToman(value) : normalizeAndTrimDecimal(value);

  const unitPrice = isQuoteRial
    ? rialToToman(trade.applied_price)
    : normalizeAndTrimDecimal(trade.applied_price);

  const quoteCurrencyName = trade.quote_currency_meta?.persian_name;
  const baseCurrencyName = trade.base_currency_meta?.persian_name;
  const quoteCode = trade.quote_currency_meta?.code;
  const baseCode = trade.base_currency_meta?.code;

  const paymentCurrency = isBuy ? quoteCurrencyName : baseCurrencyName;
  const receivedCurrency = isBuy ? baseCurrencyName : quoteCurrencyName;
  const paymentCode = isBuy ? quoteCode : baseCode;
  const receivedCode = isBuy ? baseCode : quoteCode;

  // The quote side is whichever amount corresponds to the quote currency
  const paymentAmount = isBuy
    ? formatQuoteAmount(trade.input_amount) // BUY: pay quote (rial-aware)
    : normalizeAndTrimDecimal(trade.output_amount); // SELL: pay base
  const receivedAmount = isBuy
    ? normalizeAndTrimDecimal(trade.output_amount) // BUY: receive base
    : formatQuoteAmount(trade.input_amount); // SELL: receive quote (rial-aware)

  return {
    id: trade.otc_trade_uuid,
    paymentCurrency,
    paymentAmount,
    receivedCurrency,
    receivedAmount,
    transactionType: trade.side_type,
    unitPrice,
    status: trade.status_type,
    date: trade.created_at,
    isQuoteRial,
    isQuoteUsdt,
    base_currency_meta: trade.base_currency_meta,
    quote_currency_meta: trade.quote_currency_meta,
    base_currency: trade.base_currency,
    quote_currency: trade.quote_currency,
    strategy_type: trade.strategy_type,
    fee_amount: normalizeAndTrimDecimal(trade.fee_amount),
    paymentCode,
    receivedCode,
  };
};
