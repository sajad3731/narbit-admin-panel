import type {
  CurrencyMeta,
  OTCLimitOrderCancelReasonType,
  OTCOrderAttemptOutputDTOV1,
  OTCOrderType,
  OTCOrderAttemptStatusType,
  OTCTradeOutputDTOV1,
  OTCTradeSettlementOutputDTOV1,
  OTCTradeStatusType,
  StrategyType,
  TradeSideType,
} from '@/api/generated/api';

import { formatAmountByCurrency, percent } from '@/utils/number';

// ----------------------------------------------------------------------

export interface MappedOtcAttempt {
  id: string;
  attemptNumber: number;
  providerUuid: string;
  status: OTCOrderAttemptStatusType;
  externalOrderUuid: string | null;
  requestedAmount: string;
  filledAmount: string | null;
  executedPrice: string | null;
  providerFeeAmount: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MappedOtcSettlement {
  id: string;
  mismatchAmount: string | null;
  spreadIncomeAmount: string | null;
  feeIncomeAmount: string | null;
  providerCostAmount: string | null;
  grossProfitAmount: string | null;
  netProfitAmount: string | null;
  settledBy: string | null;
  settledAt: string | null;
}

export interface MappedOtcTradeDetail {
  id: string;
  userUuid: string;
  parentTradeUuid: string | null;
  isParent: boolean;

  baseCurrency: string;
  quoteCurrency: string;
  baseCurrencyMeta: CurrencyMeta | null;
  quoteCurrencyMeta: CurrencyMeta | null;

  side: TradeSideType;
  strategy: StrategyType;
  status: OTCTradeStatusType;

  inputAmount: string;
  expectedOutputAmount: string;
  outputAmount: string | null;
  marketPrice: string;
  appliedPrice: string;
  feeAmount: string;
  providerFeeAmount: string | null;
  totalValue: string;
  valueInIrr: string | null;
  externalTraceId: string | null;
  createdAt: string;

  order_type: OTCOrderType;
  limit_price: string | null;
  expires_at: string | null;
  triggered_at: string | null;
  canceled_at: string | null;
  cancel_reason_type: OTCLimitOrderCancelReasonType | null;

  // Derived (computed here, not in the component)
  /** Currency the mismatch is denominated in: BUY → base, SELL → quote (the user's receive currency). */
  mismatchCurrency: string;
  /** Signed mismatch value for coloring/sorting/filtering. `0` when no settlement. */
  mismatchSignedNumber: number;
  /**
   * The same signed mismatch as the display-ready decimal STRING it arrived as.
   * `mismatchSignedNumber` is fine to compare against zero but must never be
   * summed — totalling money through floats drifts once per value and again on
   * every addition. Aggregations read this instead. `'0'` when no settlement.
   */
  mismatchSignedAmount: string;
  /** Spread rate as a 0..100 percentage (source field is a fraction). */
  spreadAsPercent: string;
  /** Fee rate as a 0..100 percentage (source field is a fraction). */
  feeRateAsPercent: string;
  hasSettlement: boolean;

  settlement: MappedOtcSettlement | null;
  attempts: MappedOtcAttempt[];
  /** TRIANGLE legs. Capped at depth 1 — children of children are not populated by the backend. */
  displayedChildren: MappedOtcTradeDetail[];
}

// ----------------------------------------------------------------------

/** The currencies (and their meta) a trade's amounts are denominated in. */
interface CurrencyContext {
  base: string;
  baseMeta: CurrencyMeta | null;
  quote: string;
  quoteMeta: CurrencyMeta | null;
  /** Currency the user receives — BUY → base, SELL → quote. Also the mismatch currency. */
  output: string;
  outputMeta: CurrencyMeta | null;
}

const mapAttempt = (
  attempt: OTCOrderAttemptOutputDTOV1,
  ctx: CurrencyContext
): MappedOtcAttempt => ({
  id: attempt.otc_order_attempt_uuid,
  attemptNumber: attempt.attempt_number,
  providerUuid: attempt.price_provider_uuid,
  status: attempt.status_type,
  externalOrderUuid: attempt.external_order_uuid,
  requestedAmount: formatAmountByCurrency(attempt.requested_amount, ctx.base, ctx.baseMeta),
  filledAmount: formatAmountByCurrency(attempt.filled_amount, ctx.base, ctx.baseMeta),
  executedPrice: formatAmountByCurrency(attempt.executed_price, ctx.quote, ctx.quoteMeta),
  providerFeeAmount: formatAmountByCurrency(attempt.provider_fee_amount, ctx.quote, ctx.quoteMeta),
  createdAt: attempt.created_at,
  updatedAt: attempt.updated_at,
});

const mapSettlement = (
  settlement: OTCTradeSettlementOutputDTOV1,
  ctx: CurrencyContext
): MappedOtcSettlement => ({
  id: settlement.otc_trade_settlement_uuid,
  mismatchAmount: formatAmountByCurrency(settlement.mismatch_amount, ctx.output, ctx.outputMeta),
  spreadIncomeAmount: formatAmountByCurrency(
    settlement.spread_income_amount,
    ctx.quote,
    ctx.quoteMeta
  ),
  feeIncomeAmount: formatAmountByCurrency(settlement.fee_income_amount, ctx.quote, ctx.quoteMeta),
  providerCostAmount: formatAmountByCurrency(
    settlement.provider_cost_amount,
    ctx.quote,
    ctx.quoteMeta
  ),
  grossProfitAmount: formatAmountByCurrency(
    settlement.gross_profit_amount,
    ctx.quote,
    ctx.quoteMeta
  ),
  netProfitAmount: formatAmountByCurrency(settlement.net_profit_amount, ctx.quote, ctx.quoteMeta),
  settledBy: settlement.settled_by,
  settledAt: settlement.settled_at,
});

/**
 * Map an `OTCTradeOutputDTOV1` (with nested attempts/settlement/children) to the
 * detail shape the modal and settlements page consume.
 *
 * @param depth recursion guard; children are mapped at depth 1 only, since the
 * backend does not populate children-of-children.
 */
export const mapOtcTradeDetail = (trade: OTCTradeOutputDTOV1, depth = 0): MappedOtcTradeDetail => {
  const isBuy = trade.side_type === 'BUY';

  const ctx: CurrencyContext = {
    base: trade.base_currency,
    baseMeta: trade.base_currency_meta,
    quote: trade.quote_currency,
    quoteMeta: trade.quote_currency_meta,
    output: isBuy ? trade.base_currency : trade.quote_currency,
    outputMeta: isBuy ? trade.base_currency_meta : trade.quote_currency_meta,
  };

  // Currency the user pays in — BUY → quote, SELL → base.
  const inputCurrency = isBuy ? ctx.quote : ctx.base;
  const inputMeta = isBuy ? ctx.quoteMeta : ctx.baseMeta;

  const settlement = trade.settlement ? mapSettlement(trade.settlement, ctx) : null;

  return {
    id: trade.otc_trade_uuid,
    userUuid: trade.user_uuid,
    parentTradeUuid: trade.parent_otc_trade_uuid,
    isParent: trade.is_parent,

    baseCurrency: trade.base_currency,
    quoteCurrency: trade.quote_currency,
    baseCurrencyMeta: trade.base_currency_meta,
    quoteCurrencyMeta: trade.quote_currency_meta,

    side: trade.side_type,
    strategy: trade.strategy_type,
    status: trade.status_type,

    inputAmount: formatAmountByCurrency(trade.input_amount, inputCurrency, inputMeta),
    expectedOutputAmount: formatAmountByCurrency(
      trade.expected_output_amount,
      ctx.output,
      ctx.outputMeta
    ),
    outputAmount: formatAmountByCurrency(trade.output_amount, ctx.output, ctx.outputMeta),
    marketPrice: formatAmountByCurrency(trade.market_price, ctx.quote, ctx.quoteMeta),
    appliedPrice: formatAmountByCurrency(trade.applied_price, ctx.quote, ctx.quoteMeta),
    feeAmount: formatAmountByCurrency(trade.fee_amount, ctx.quote, ctx.quoteMeta),
    providerFeeAmount: formatAmountByCurrency(trade.provider_fee_amount, ctx.quote, ctx.quoteMeta),
    totalValue: formatAmountByCurrency(trade.total_value, ctx.quote, ctx.quoteMeta),
    valueInIrr: formatAmountByCurrency(trade.value_in_irr, 'IRR'),
    externalTraceId: trade.external_trace_id,
    createdAt: trade.created_at,

    order_type: trade.order_type,
    limit_price: formatAmountByCurrency(trade.limit_price, ctx.quote, ctx.quoteMeta),
    expires_at: trade.expires_at,
    triggered_at: trade.triggered_at,
    canceled_at: trade.canceled_at,
    cancel_reason_type: trade.cancel_reason_type,

    mismatchCurrency: ctx.output,
    mismatchSignedNumber: Number(settlement?.mismatchAmount ?? 0) || 0,
    mismatchSignedAmount: settlement?.mismatchAmount || '0',
    spreadAsPercent: percent(trade.spread_rate, undefined, true),
    feeRateAsPercent: percent(trade.fee_rate, undefined, true),
    hasSettlement: settlement !== null,

    settlement,
    attempts: (trade.attempts ?? []).map((attempt) => mapAttempt(attempt, ctx)),
    displayedChildren:
      depth === 0 ? (trade.children ?? []).map((child) => mapOtcTradeDetail(child, depth + 1)) : [],
  };
};
