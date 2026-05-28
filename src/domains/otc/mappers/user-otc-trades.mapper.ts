import type { SortDirection } from '@mui/material';
import type {
  CurrencyType,
  StrategyType,
  TradeSideType,
  OTCTradeStatusType,
  OTCTradeOutputDTOV1,
  OTCMarketStatusType,
  SearchOtcTradesApiV1AdminOtcTradesGetParams,
} from 'src/api/generated/api';

import { rialToToman } from 'src/utils/money-api';
import { normalizeAndTrimDecimal } from 'src/utils/format-number';
import { sortOrderCorrection, tablePageCorrection } from 'src/utils/table-utils';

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
  baseCurrency?: CurrencyType | null;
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
  base_currency: input.baseCurrency,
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
}

export const mapTrades = (trade: OTCTradeOutputDTOV1): MappedUserOtcTrades => {
  const isBuy = trade.side_type === 'BUY';

  const isQuoteUsdt = trade.quote_currency === 'USDT';
  const isQuoteRial = trade.quote_currency === 'IRR';
  // const isBaseRial = trade.base_currency === 'IRR';

  const unitPrice = isQuoteRial
    ? rialToToman(trade.applied_price)
    : normalizeAndTrimDecimal(trade.applied_price);

  const quoteCurrencyName = trade.quote_currency_meta?.persian_name;
  const baseCurrencyName = trade.base_currency_meta?.persian_name;

  const paymentCurrency = isBuy ? quoteCurrencyName : baseCurrencyName;
  const receivedCurrency = isBuy ? baseCurrencyName : quoteCurrencyName;
  const paymentAmount = normalizeAndTrimDecimal(isBuy ? trade.input_amount : trade.output_amount);
  const receivedAmount = normalizeAndTrimDecimal(isBuy ? trade.output_amount : trade.input_amount);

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
  };
};
