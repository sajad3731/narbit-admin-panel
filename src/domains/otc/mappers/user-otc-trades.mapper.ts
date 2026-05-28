import type { SortDirection } from '@mui/material';
import type {
  CurrencyType,
  CurrencyMeta,
  StrategyType,
  TradeSideType,
  OTCTradeStatusType,
  OTCTradeOutputDTOV1,
  OTCMarketStatusType,
  SearchOtcTradesApiV1AdminOtcTradesGetParams,
} from 'src/api/generated/api';

import { sortOrderCorrection, tablePageCorrection } from 'src/utils/table-utils';

//-------------------------------------------------------------------------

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
  sort_column: input.orderBy,
  sort_order: input.order !== undefined ? sortOrderCorrection(input.order, true) : undefined,
  user_uuid: input.id,
  side_type: input.side,
  strategy_type: input.strategy,
  status_type: input.status,
  is_parent: input.isParent,
  date_from: input.from,
  date_to: input.to,
});

//-------------------------------------------------------------------------

export interface MappedUserOtcTrades {
  id: string;
  paymentCurrency: string;
  paymentAmount: string | null;
  receivedCurrency: string;
  receivedAmount: string | null;
  transactionType: TradeSideType;
  unitPrice: string;
  status: OTCTradeStatusType;
  date: string;
  // Raw trade fields, consumed by the global OTC settlements page (the user-page
  // table ignores them). Additive — does not change existing column behavior.
  userUuid: string;
  baseCurrency: string;
  quoteCurrency: string;
  baseCurrencyMeta: CurrencyMeta | null;
  quoteCurrencyMeta: CurrencyMeta | null;
  strategy: StrategyType;
  isParent: boolean;
  inputAmount: string;
  expectedOutputAmount: string;
  outputAmount: string | null;
}

export const mapTrades = (trade: OTCTradeOutputDTOV1): MappedUserOtcTrades => {
  const isBuy = trade.side_type === 'BUY';

  return {
    id: trade.otc_trade_uuid,
    paymentCurrency: isBuy ? trade.quote_currency : trade.base_currency,
    paymentAmount: isBuy ? trade.input_amount : trade.output_amount,
    receivedCurrency: isBuy ? trade.base_currency : trade.quote_currency,
    receivedAmount: isBuy ? trade.output_amount : trade.input_amount,
    transactionType: trade.side_type,
    unitPrice: trade.applied_price,
    status: trade.status_type,
    date: trade.created_at,
    userUuid: trade.user_uuid,
    baseCurrency: trade.base_currency,
    quoteCurrency: trade.quote_currency,
    baseCurrencyMeta: trade.base_currency_meta,
    quoteCurrencyMeta: trade.quote_currency_meta,
    strategy: trade.strategy_type,
    isParent: trade.is_parent,
    inputAmount: trade.input_amount,
    expectedOutputAmount: trade.expected_output_amount,
    outputAmount: trade.output_amount,
  };
};
