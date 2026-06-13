import type {
  CurrencyMeta,
  OTCOrderAttemptOutputDTOV1,
  OTCOrderAttemptStatusType,
  OTCTradeOutputDTOV1,
  OTCTradeSettlementOutputDTOV1,
  OTCTradeStatusType,
  StrategyType,
  TradeSideType,
} from 'src/api/generated/api';

import { CONFIG } from 'src/global-config';
import { normalizeAndTrimDecimal, rialToToman } from 'src/utils/number';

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
  spreadRate: string;
  feeRate: string;
  feeAmount: string;
  providerFeeAmount: string | null;
  totalValue: string;
  valueInIrr: string | null;
  externalTraceId: string | null;
  createdAt: string;

  // Derived (computed here, not in the component)
  /** Currency the mismatch is denominated in: BUY → base, SELL → quote (the user's receive currency). */
  mismatchCurrency: string;
  /** Signed mismatch value for coloring/sorting. `0` when no settlement. */
  mismatchSignedNumber: number;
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

/**
 * Make a raw backend amount display-ready, per the panel rule that all unit and
 * precision changes happen in the mapper — the UI only adds separators/labels.
 * - IRR is converted rial → toman, decided by the always-present currency code.
 * - Other currencies are precision-trimmed, preferring the currency meta's
 *   precision and falling back to the USDT/USDC config precision when the backend
 *   has not supplied meta yet.
 * Null/undefined pass through so the UI can render its empty state.
 */
function toDisplayAmount(value: string, currency: string, meta?: CurrencyMeta | null): string;
function toDisplayAmount(
  value: string | null,
  currency: string,
  meta?: CurrencyMeta | null
): string | null;
function toDisplayAmount(
  value: string | null | undefined,
  currency: string,
  meta?: CurrencyMeta | null
): string | null | undefined {
  if (value == null) return value;
  if (currency === 'IRR') return rialToToman(value);
  const precision =
    meta?.precision ??
    (currency === 'USDT' || currency === 'USDC' ? CONFIG.usdtPrecision : undefined);
  return normalizeAndTrimDecimal(value, precision ? { precision } : undefined);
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
  requestedAmount: toDisplayAmount(attempt.requested_amount, ctx.base, ctx.baseMeta),
  filledAmount: toDisplayAmount(attempt.filled_amount, ctx.base, ctx.baseMeta),
  executedPrice: toDisplayAmount(attempt.executed_price, ctx.quote, ctx.quoteMeta),
  providerFeeAmount: toDisplayAmount(attempt.provider_fee_amount, ctx.quote, ctx.quoteMeta),
  createdAt: attempt.created_at,
  updatedAt: attempt.updated_at,
});

const mapSettlement = (
  settlement: OTCTradeSettlementOutputDTOV1,
  ctx: CurrencyContext
): MappedOtcSettlement => ({
  id: settlement.otc_trade_settlement_uuid,
  mismatchAmount: toDisplayAmount(settlement.mismatch_amount, ctx.output, ctx.outputMeta),
  spreadIncomeAmount: toDisplayAmount(settlement.spread_income_amount, ctx.quote, ctx.quoteMeta),
  feeIncomeAmount: toDisplayAmount(settlement.fee_income_amount, ctx.quote, ctx.quoteMeta),
  providerCostAmount: toDisplayAmount(settlement.provider_cost_amount, ctx.quote, ctx.quoteMeta),
  grossProfitAmount: toDisplayAmount(settlement.gross_profit_amount, ctx.quote, ctx.quoteMeta),
  netProfitAmount: toDisplayAmount(settlement.net_profit_amount, ctx.quote, ctx.quoteMeta),
  settledBy: settlement.settled_by,
  settledAt: settlement.settled_at,
});

// const toPercent = (value: string | null | undefined): number => {
//   const numeric = Number(value);
//   return Number.isFinite(numeric) ? numeric * 100 : 0;
// };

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

    inputAmount: toDisplayAmount(trade.input_amount, inputCurrency, inputMeta),
    expectedOutputAmount: toDisplayAmount(trade.expected_output_amount, ctx.output, ctx.outputMeta),
    outputAmount: toDisplayAmount(trade.output_amount, ctx.output, ctx.outputMeta),
    marketPrice: toDisplayAmount(trade.market_price, ctx.quote, ctx.quoteMeta),
    appliedPrice: toDisplayAmount(trade.applied_price, ctx.quote, ctx.quoteMeta),
    spreadRate: trade.spread_rate,
    feeRate: trade.fee_rate,
    feeAmount: toDisplayAmount(trade.fee_amount, ctx.quote, ctx.quoteMeta),
    providerFeeAmount: toDisplayAmount(trade.provider_fee_amount, ctx.quote, ctx.quoteMeta),
    totalValue: toDisplayAmount(trade.total_value, ctx.quote, ctx.quoteMeta),
    valueInIrr: toDisplayAmount(trade.value_in_irr, 'IRR'),
    externalTraceId: trade.external_trace_id,
    createdAt: trade.created_at,

    mismatchCurrency: ctx.output,
    mismatchSignedNumber: Number(settlement?.mismatchAmount ?? 0) || 0,
    spreadAsPercent: trade.spread_rate,
    feeRateAsPercent: trade.fee_rate,
    hasSettlement: settlement !== null,

    settlement,
    attempts: (trade.attempts ?? []).map((attempt) => mapAttempt(attempt, ctx)),
    displayedChildren:
      depth === 0 ? (trade.children ?? []).map((child) => mapOtcTradeDetail(child, depth + 1)) : [],
  };
};
