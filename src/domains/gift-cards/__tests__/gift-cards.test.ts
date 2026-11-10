import { it, expect, describe } from 'vitest';

import { isOrderConflict, getDuplicateRows, isDuplicateCodeError } from '../utils/api-errors';
import { normaliseCode, parsePastedCodes } from '../utils/code-rows';
import { getPartialDelivery } from '../utils/partial-delivery';

const apiError = (status: number, detail: Record<string, unknown>) => ({
  response: { status, data: { detail } },
});

describe('getPartialDelivery', () => {
  const order = { quantity: 3, unit_price_usdt: '10.00', fee_rate: '0.025', total_usdt: '30.75' };

  it('refunds the undelivered units and their share of the fee', () => {
    // 2 delivered: 20 + ceil(0.5 / 0.01) * 0.01 = 20.50 settled, 10.25 back.
    expect(getPartialDelivery(order, 2)).toEqual({
      delivered: 2,
      refundedCount: 1,
      refundedUsdt: '10.25',
    });
  });

  it('rounds the fee up to the cent', () => {
    const odd = { quantity: 2, unit_price_usdt: '3.33', fee_rate: '0.025', total_usdt: '6.82' };
    // fee on one unit: 0.08325 -> 0.09
    expect(getPartialDelivery(odd, 1).refundedUsdt).toBe('3.4');
  });

  it('refunds nothing on a full delivery', () => {
    expect(getPartialDelivery(order, 3).refundedUsdt).toBe('0');
  });
});

describe('code helpers', () => {
  it('normalises like the backend duplicate check', () => {
    expect(normaliseCode(' ab-12 cd ')).toBe('AB12CD');
  });

  it('splits pasted codes by line and drops blanks', () => {
    expect(parsePastedCodes(' A1 \r\n\r\nB2\n')).toEqual(['A1', 'B2']);
  });
});

describe('api errors', () => {
  it('treats order state errors as conflicts, not duplicates', () => {
    const error = apiError(409, { code: 'GIFT_CARD_ORDER_NOT_CLAIMABLE' });
    expect(isOrderConflict(error)).toBe(true);
    expect(isDuplicateCodeError(error)).toBe(false);
  });

  it('recognises a duplicate code and its rows', () => {
    const error = apiError(409, { code: 'GIFT_CARD_DUPLICATE_CODE', code_indexes: [1, 'x', 3] });
    expect(isDuplicateCodeError(error)).toBe(true);
    expect(isOrderConflict(error)).toBe(false);
    expect(getDuplicateRows(error)).toEqual([1, 3]);
  });

  it('survives errors without a body', () => {
    expect(isOrderConflict(new Error('network'))).toBe(false);
    expect(getDuplicateRows(undefined)).toEqual([]);
  });
});
