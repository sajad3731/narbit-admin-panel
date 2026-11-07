import type { GiftCardOrderDetailOutputDTOV1 } from '@/api/generated/api';

import Decimal from 'decimal.js';

// ----------------------------------------------------------------------

const FEE_STEP = '0.01';

export interface PartialDelivery {
  delivered: number;
  refundedCount: number;
  refundedUsdt: string;
}

/**
 * Preview of spec §5.1 for the complete form: `settled = d × unit + round_up(d ×
 * unit × fee_rate, 0.01)`, the rest of the total is unblocked. The backend still
 * computes the real figures; this only tells the operator what they are confirming.
 */
export const getPartialDelivery = (
  order: Pick<
    GiftCardOrderDetailOutputDTOV1,
    'quantity' | 'unit_price_usdt' | 'fee_rate' | 'total_usdt'
  >,
  delivered: number
): PartialDelivery => {
  const price = new Decimal(order.unit_price_usdt).times(delivered);
  const fee = price
    .times(order.fee_rate)
    .dividedBy(FEE_STEP)
    .toDecimalPlaces(0, Decimal.ROUND_CEIL)
    .times(FEE_STEP);

  return {
    delivered,
    refundedCount: order.quantity - delivered,
    refundedUsdt: new Decimal(order.total_usdt).minus(price).minus(fee).toFixed(),
  };
};
