import { it, expect, describe } from 'vitest';

import { canForceRelease, hasDiscount, hasTax, isSettledStatus } from '../utils/order-rules';

describe('canForceRelease', () => {
  const order = { status_type: 'IN_PROGRESS', assigned_admin: 'sara' } as const;

  it('shows for an in-progress order assigned to someone else, with the permission', () => {
    expect(canForceRelease(order, 'amin', true)).toBe(true);
  });

  it('hides without the permission', () => {
    expect(canForceRelease(order, 'amin', false)).toBe(false);
  });

  it('hides on the operator own order', () => {
    expect(canForceRelease(order, 'sara', true)).toBe(false);
  });

  it.each(['PENDING', 'COMPLETED', 'PARTIALLY_COMPLETED', 'REJECTED'] as const)(
    'hides while the order is %s',
    (status_type) => {
      expect(canForceRelease({ ...order, status_type }, 'amin', true)).toBe(false);
    }
  );

  it('hides when nobody holds the order', () => {
    expect(canForceRelease({ ...order, assigned_admin: null }, 'amin', true)).toBe(false);
  });

  it('hides when the current username is unknown', () => {
    expect(canForceRelease(order, undefined, true)).toBe(false);
    expect(canForceRelease(order, '', true)).toBe(false);
  });
});

describe('hasTax', () => {
  it('is false for an order from before the tax: zero rate, zero amount', () => {
    expect(hasTax({ tax_rate: '0', tax_usdt: '0' })).toBe(false);
    expect(hasTax({ tax_rate: '0.000000000000000000', tax_usdt: '0.00' })).toBe(false);
  });

  it('is true once the order carries a rate or an amount', () => {
    expect(hasTax({ tax_rate: '0.1', tax_usdt: '0.40' })).toBe(true);
    // A queue row has no rate, only the amount.
    expect(hasTax({ tax_usdt: '0.40' })).toBe(true);
    expect(hasTax({ tax_usdt: '0' })).toBe(false);
  });

  it('survives a missing or unreadable value instead of breaking the row', () => {
    expect(hasTax({})).toBe(false);
    expect(hasTax({ tax_rate: null, tax_usdt: null })).toBe(false);
    expect(hasTax({ tax_usdt: 'n/a' })).toBe(false);
  });
});

describe('hasDiscount', () => {
  it('follows the amount, not the code', () => {
    expect(hasDiscount({ discount_usdt: '2.50' })).toBe(true);
    expect(hasDiscount({ discount_usdt: '0' })).toBe(false);
    expect(hasDiscount({})).toBe(false);
  });
});

describe('isSettledStatus', () => {
  it.each(['COMPLETED', 'PARTIALLY_COMPLETED', 'REJECTED'] as const)(
    'shows the settlement block once the order is %s',
    (status) => {
      expect(isSettledStatus(status)).toBe(true);
    }
  );

  it.each(['PENDING', 'IN_PROGRESS', 'CANCELED'] as const)('hides it while %s', (status) => {
    expect(isSettledStatus(status)).toBe(false);
  });
});
