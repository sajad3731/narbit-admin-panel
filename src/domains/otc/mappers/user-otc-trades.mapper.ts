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

import { formatWithPrecision, normalizeAndTrimDecimal } from 'src/utils/number';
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
  baseCurrency?: CurrencyType;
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
  readonly base_currency_meta: CurrencyMeta | null;
  readonly quote_currency_meta: CurrencyMeta | null;
  base_currency: string;
  quote_currency: string;
  strategy_type: StrategyType;
  fee_amount: string;
  paymentCode?: string;
  receivedCode?: string;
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

  const isQuoteUsdt = trade.quote_currency === 'USDT';
  const isQuoteRial = trade.quote_currency === 'IRR';

  // -------------------------------------------------------------------------
  // ۱. تابع کمکی برای اعمال Precision روی مقادیر Quote (با هندل کردن ریال)
  // -------------------------------------------------------------------------
  const formatQuoteAmount = (value: string) =>
    formatWithPrecision(value, isQuoteRial ? 'IRR' : trade.quote_currency_meta?.precision);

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

  // input_amount همیشه حجم Quote است
  // output_amount همیشه حجم Base است (ممکن است null باشد، پس باید چک شود)
  const paymentAmount = isBuy
    ? formatQuoteAmount(trade.input_amount) // BUY: کاربر Quote (مثل ریال/تتر) پرداخت می‌کند
    : trade.output_amount
      ? formatBaseAmount(trade.output_amount)
      : null; // SELL: کاربر Base (مثل بیت‌کوین) پرداخت می‌کند

  const receivedAmount = isBuy
    ? trade.output_amount
      ? formatBaseAmount(trade.output_amount)
      : null // BUY: کاربر Base دریافت می‌کند
    : formatQuoteAmount(trade.input_amount); // SELL: کاربر Quote دریافت می‌کند

  // منطق کارمزد (fee_amount):
  // معمولاً در صرافی‌ها، کارمزد از ارزی کسر می‌شود که کاربر دریافت می‌کند (Received Currency).
  // پس اگر کاربر خرید انجام داده، کارمزد از Base و اگر فروش انجام داده از Quote کم می‌شود.
  const fee_amount = isBuy
    ? formatBaseAmount(trade.fee_amount)
    : formatQuoteAmount(trade.fee_amount);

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
    isQuoteRial,
    isQuoteUsdt,
    base_currency_meta: trade.base_currency_meta,
    quote_currency_meta: trade.quote_currency_meta,
    base_currency: trade.base_currency,
    quote_currency: trade.quote_currency,
    strategy_type: trade.strategy_type,
    fee_amount,
    paymentCode,
    receivedCode,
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
