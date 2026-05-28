import type {
  CurrencyMeta,
  StrategyType,
  TradeSideType,
  OTCTradeStatusType,
  OTCTradeOutputDTOV1,
  OTCOrderAttemptStatusType,
  OTCOrderAttemptOutputDTOV1,
  OTCTradeSettlementOutputDTOV1,
} from 'src/api/generated/api';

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
  spreadAsPercent: number;
  /** Fee rate as a 0..100 percentage (source field is a fraction). */
  feeRateAsPercent: number;
  hasSettlement: boolean;

  settlement: MappedOtcSettlement | null;
  attempts: MappedOtcAttempt[];
  /** TRIANGLE legs. Capped at depth 1 — children of children are not populated by the backend. */
  displayedChildren: MappedOtcTradeDetail[];
}

// ----------------------------------------------------------------------

const mapAttempt = (attempt: OTCOrderAttemptOutputDTOV1): MappedOtcAttempt => ({
  id: attempt.otc_order_attempt_uuid,
  attemptNumber: attempt.attempt_number,
  providerUuid: attempt.price_provider_uuid,
  status: attempt.status_type,
  externalOrderUuid: attempt.external_order_uuid,
  requestedAmount: attempt.requested_amount,
  filledAmount: attempt.filled_amount,
  executedPrice: attempt.executed_price,
  providerFeeAmount: attempt.provider_fee_amount,
  createdAt: attempt.created_at,
  updatedAt: attempt.updated_at,
});

const mapSettlement = (settlement: OTCTradeSettlementOutputDTOV1): MappedOtcSettlement => ({
  id: settlement.otc_trade_settlement_uuid,
  mismatchAmount: settlement.mismatch_amount,
  spreadIncomeAmount: settlement.spread_income_amount,
  feeIncomeAmount: settlement.fee_income_amount,
  providerCostAmount: settlement.provider_cost_amount,
  grossProfitAmount: settlement.gross_profit_amount,
  netProfitAmount: settlement.net_profit_amount,
  settledBy: settlement.settled_by,
  settledAt: settlement.settled_at,
});

const toPercent = (value: string | null | undefined): number => {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric * 100 : 0;
};

/**
 * Map an `OTCTradeOutputDTOV1` (with nested attempts/settlement/children) to the
 * detail shape the modal and settlements page consume.
 *
 * @param depth recursion guard; children are mapped at depth 1 only, since the
 * backend does not populate children-of-children.
 */
export const mapOtcTradeDetail = (trade: OTCTradeOutputDTOV1, depth = 0): MappedOtcTradeDetail => {
  const settlement = trade.settlement ? mapSettlement(trade.settlement) : null;
  const isBuy = trade.side_type === 'BUY';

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

    inputAmount: trade.input_amount,
    expectedOutputAmount: trade.expected_output_amount,
    outputAmount: trade.output_amount,
    marketPrice: trade.market_price,
    appliedPrice: trade.applied_price,
    spreadRate: trade.spread_rate,
    feeRate: trade.fee_rate,
    feeAmount: trade.fee_amount,
    providerFeeAmount: trade.provider_fee_amount,
    totalValue: trade.total_value,
    valueInIrr: trade.value_in_irr,
    externalTraceId: trade.external_trace_id,
    createdAt: trade.created_at,

    mismatchCurrency: isBuy ? trade.base_currency : trade.quote_currency,
    mismatchSignedNumber: Number(settlement?.mismatchAmount ?? 0) || 0,
    spreadAsPercent: toPercent(trade.spread_rate),
    feeRateAsPercent: toPercent(trade.fee_rate),
    hasSettlement: settlement !== null,

    settlement,
    attempts: (trade.attempts ?? []).map(mapAttempt),
    displayedChildren:
      depth === 0 ? (trade.children ?? []).map((child) => mapOtcTradeDetail(child, depth + 1)) : [],
  };
};
