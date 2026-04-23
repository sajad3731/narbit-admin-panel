import type { TradeSideType, OTCTradeStatusType, OTCTradeOutputDTOV1 } from 'src/api/generated/api';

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
  };
};
