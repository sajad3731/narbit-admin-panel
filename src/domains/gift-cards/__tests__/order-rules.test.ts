import { it, expect, describe } from 'vitest';

import { canForceRelease } from '../utils/order-rules';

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
