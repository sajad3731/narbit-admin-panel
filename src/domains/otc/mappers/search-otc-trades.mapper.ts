import type { SortDirection } from '@mui/material';
import type {
  CurrencyMeta,
  CurrencyType,
  OTCOrderType,
  OTCTradeOutputDTOV1,
  OTCTradeStatusType,
  OtcSearchOtcTradesParams,
  StrategyType,
  TradeSideType,
} from '@/api/generated/api';
import type { DateInput } from '@/utils/date';

import { toApiDateTime } from '@/utils/date';
import { formatAmountByCurrency, normalizeAndTrimDecimal } from '@/utils/number';
import { sortOrderCorrection, tablePageCorrection } from '@/utils/table';

//-------------------------------------------------------------------------

const orderByMapper: Partial<Record<string, 'created_at'>> = {
  createdAt: 'created_at',
};

export interface MappedSearchOtcTradesInput {
  page?: number;
  rowsPerPage?: number;
  orderBy?: string;
  order?: SortDirection;
  id?: string | null;
  baseCurrency?: CurrencyType;
  quoteCurrency?: CurrencyType | null;
  /**
   * UI-side currency filters — «ارز پرداختی» / «ارز دریافتی». The API only knows
   * base/quote, so these are resolved against `side` before being sent.
   */
  paidCurrency?: CurrencyType | null;
  receivedCurrency?: CurrencyType | null;
  side?: TradeSideType | null;
  strategy?: StrategyType | null;
  status?: OTCTradeStatusType | null;
  orderType?: OTCOrderType | null;
  isParent?: boolean | null;
  /** Whatever the range picker holds — a dayjs, a Date, or nothing at all. */
  from?: DateInput;
  to?: DateInput;
}

/**
 * A trade is always stored as base/quote, while the trades page filters by the
 * side the user actually pays and receives: a BUY pays quote and receives base,
 * a SELL is the mirror. Without a side the buy orientation is used, which is the
 * only orientation the API can express.
 */
const resolveCurrencies = (input: MappedSearchOtcTradesInput) => {
  const isSell = input.side === 'SELL';

  return {
    base_currency: input.baseCurrency ?? (isSell ? input.paidCurrency : input.receivedCurrency),
    quote_currency: input.quoteCurrency ?? (isSell ? input.receivedCurrency : input.paidCurrency),
  };
};

export const mapSearchOtcTradesInput = (
  input: MappedSearchOtcTradesInput
): OtcSearchOtcTradesParams => ({
  page: tablePageCorrection(input.page),
  page_size: input.rowsPerPage,
  sort_column: input.orderBy ? orderByMapper[input.orderBy] : undefined,
  sort_order: input.order !== undefined ? sortOrderCorrection(input.order, true) : undefined,
  user_uuid: input.id,
  side_type: input.side,
  strategy_type: input.strategy,
  status_type: input.status,
  order_types: input.orderType ? [input.orderType] : undefined,
  is_parent: input.isParent,
  // Both ends are inclusive and the picker only offers whole days, so the range
  // runs from midnight of the first day to the last moment of the last.
  date_from: toApiDateTime(input.from, 'start'),
  date_to: toApiDateTime(input.to, 'end'),
  ...resolveCurrencies(input),
});

//-------------------------------------------------------------------------

export interface MappedSearchOtcTrades {
  id: string;
  paymentCurrency?: string;
  paymentAmount: string | null;
  receivedCurrency?: string;
  receivedAmount: string | null;
  side: TradeSideType;
  unitPrice: string;
  status: OTCTradeStatusType;
  order_type: OTCOrderType;
  limit_price: string | null;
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
  isQuoteRial: boolean;
  isQuoteUsdt: boolean;
  paymentCode?: string;
  receivedCode?: string;
  total: string;
}

export const mapSearchOtcTrades = (trade: OTCTradeOutputDTOV1): MappedSearchOtcTrades => {
  const isBuy = trade.side_type === 'BUY';

  const isQuoteUsdt = trade.quote_currency === 'USDT';
  const isQuoteRial = trade.quote_currency === 'IRR';

  // -------------------------------------------------------------------------
  // ۱. تابع کمکی برای اعمال Precision روی مقادیر Quote (با هندل کردن ریال)
  // -------------------------------------------------------------------------
  const formatQuoteAmount = (value: string) =>
    formatAmountByCurrency(value, trade.quote_currency, trade.quote_currency_meta);

  // -------------------------------------------------------------------------
  // ۲. تابع کمکی برای اعمال Precision روی مقادیر Base
  // -------------------------------------------------------------------------
  const formatBaseAmount = (value: string) =>
    normalizeAndTrimDecimal(value, {
      precision: trade.base_currency_meta?.precision,
    });

  // -------------------------------------------------------------------------

  // Unit Price (قیمت اعمال شده): همیشه ارزش Base بر مبنای Quote هست، پس فرمت Quote می‌گیره
  const unitPrice = formatQuoteAmount(trade.applied_price);

  const quoteCurrencyName = trade.quote_currency_meta?.persian_name;
  const baseCurrencyName = trade.base_currency_meta?.persian_name;
  const quoteCode = trade.quote_currency_meta?.code;
  const baseCode = trade.base_currency_meta?.code;

  const paymentCurrency = isBuy ? quoteCurrencyName : baseCurrencyName;
  const receivedCurrency = isBuy ? baseCurrencyName : quoteCurrencyName;
  const paymentCode = isBuy ? quoteCode : baseCode;
  const receivedCode = isBuy ? baseCode : quoteCode;

  // input_amount = سمتی که کاربر می‌پردازد (BUY → Quote، SELL → Base)
  // output_amount = سمتی که کاربر دریافت می‌کند (BUY → Base، SELL → Quote) — ممکن است null باشد
  const paymentAmount = isBuy
    ? formatQuoteAmount(trade.input_amount) // BUY: کاربر Quote (مثل ریال/تتر) پرداخت می‌کند
    : formatBaseAmount(trade.input_amount); // SELL: کاربر Base (مثل بیت‌کوین) پرداخت می‌کند

  const receivedAmount = isBuy
    ? trade.output_amount
      ? formatBaseAmount(trade.output_amount)
      : null // BUY: کاربر Base دریافت می‌کند
    : trade.output_amount
      ? formatQuoteAmount(trade.output_amount)
      : null; // SELL: کاربر Quote دریافت می‌کند

  return {
    id: trade.otc_trade_uuid,
    paymentCurrency,
    paymentAmount,
    receivedCurrency,
    receivedAmount,
    side: trade.side_type,
    unitPrice,
    status: trade.status_type,
    order_type: trade.order_type,
    limit_price: trade.limit_price ? formatQuoteAmount(trade.limit_price) : null,
    date: trade.created_at,
    userUuid: trade.user_uuid,
    baseCurrency: trade.base_currency,
    quoteCurrency: trade.quote_currency,
    baseCurrencyMeta: trade.base_currency_meta,
    quoteCurrencyMeta: trade.quote_currency_meta,
    strategy: trade.strategy_type,
    isParent: trade.is_parent,
    // Display-ready amounts (rial → toman for IRR, currency precision otherwise),
    // matching paymentAmount/receivedAmount so the settlements table never converts.
    inputAmount: paymentAmount,
    expectedOutputAmount: isBuy
      ? formatBaseAmount(trade.expected_output_amount)
      : formatQuoteAmount(trade.expected_output_amount),
    outputAmount: receivedAmount,
    isQuoteRial,
    isQuoteUsdt,
    paymentCode,
    receivedCode,
    // Quote-currency figure, formatted like the detail mapper's `totalValue`:
    // toman for IRR, the quote's own precision for anything else.
    total: formatQuoteAmount(trade.total_value),
  };
};
