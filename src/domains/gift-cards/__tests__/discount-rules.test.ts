import { it, expect, describe } from 'vitest';

import {
  DISCOUNT_CODE_PATTERN,
  DISCOUNT_ERROR_FIELDS,
  generateDiscountCode,
  getDiscountState,
  getUserCapProgress,
  isDiscountExpired,
  isDiscountScheduled,
  normalizeDiscountCode,
  percentToRate,
  rateToPercent,
} from '../utils/discount-rules';

describe('rate and percent', () => {
  it('reads the full-scale rate the API sends as a plain percentage', () => {
    expect(rateToPercent('0.200000000000000000')).toBe('20');
    expect(rateToPercent('0.125')).toBe('12.5');
    expect(rateToPercent('1')).toBe('100');
  });

  it('sends a typed percentage back as a rate, without float noise', () => {
    expect(percentToRate('20')).toBe('0.2');
    expect(percentToRate('12.5')).toBe('0.125');
    expect(percentToRate('7')).toBe('0.07');
  });
});

describe('code text', () => {
  it('upper-cases and trims what the admin typed', () => {
    expect(normalizeDiscountCode('  yalda-20 ')).toBe('YALDA-20');
  });

  it.each(['ABC', 'YALDA_1405', 'A-B-C', 'X'.repeat(32)])('accepts %s', (code) => {
    expect(DISCOUNT_CODE_PATTERN.test(code)).toBe(true);
  });

  it.each(['AB', 'abc', 'HAS SPACE', 'کد', 'X'.repeat(33)])('refuses %s', (code) => {
    expect(DISCOUNT_CODE_PATTERN.test(code)).toBe(false);
  });

  it('generates 8 unambiguous characters the backend accepts', () => {
    for (let i = 0; i < 50; i += 1) {
      const code = generateDiscountCode();
      expect(code).toMatch(/^[A-HJKMNP-Z2-9]{8}$/);
      expect(DISCOUNT_CODE_PATTERN.test(code)).toBe(true);
    }
  });
});

describe('discount state', () => {
  const now = Date.parse('2026-11-10T12:00:00Z');
  const live = {
    is_deleted: false,
    status_type: 'ACTIVE',
    started_at: null,
    expires_at: null,
  } as const;

  it('is active with no window', () => {
    expect(getDiscountState(live, now)).toBe('ACTIVE');
  });

  it('is scheduled until its start', () => {
    const code = { ...live, started_at: '2026-11-10T16:00:00+03:30' };
    expect(isDiscountScheduled(code, now)).toBe(true);
    expect(getDiscountState(code, now)).toBe('SCHEDULED');
  });

  it('reads the offset: 15:00 Tehran is already past noon UTC', () => {
    const code = { ...live, started_at: '2026-11-10T15:00:00+03:30' };
    expect(isDiscountScheduled(code, now)).toBe(false);
  });

  it('is expired from its expiry instant on', () => {
    expect(isDiscountExpired({ ...live, expires_at: '2026-11-10T12:00:00Z' }, now)).toBe(true);
    expect(isDiscountExpired({ ...live, expires_at: '2026-11-10T12:00:01Z' }, now)).toBe(false);
    expect(getDiscountState({ ...live, expires_at: '2026-11-09T00:00:00Z' }, now)).toBe('EXPIRED');
  });

  it('lets "switched off" and "deleted" win over the dates', () => {
    const expired = { ...live, expires_at: '2026-11-09T00:00:00Z' };
    expect(getDiscountState({ ...expired, status_type: 'INACTIVE' }, now)).toBe('INACTIVE');
    expect(getDiscountState({ ...expired, is_deleted: true }, now)).toBe('DELETED');
  });
});

describe('user cap progress', () => {
  it('is null without a cap', () => {
    expect(getUserCapProgress({ used_user_count: 5, max_users: null })).toBeNull();
  });

  it('is the share used, never above 100', () => {
    expect(getUserCapProgress({ used_user_count: 25, max_users: 100 })).toBe(25);
    expect(getUserCapProgress({ used_user_count: 12, max_users: 10 })).toBe(100);
  });
});

describe('server error fields', () => {
  it('gives every field-level 400/409 of the API a field', () => {
    const codes = [
      'ALREADY_EXISTS',
      'INVALID',
      'RATE_INVALID',
      'AMOUNT_INVALID',
      'LIMIT_INVALID',
      'WINDOW_INVALID',
      'USER_CONDITION_INVALID',
      'COUNTRY_INVALID',
      'BRAND_INVALID',
    ];
    codes.forEach((code) => {
      expect(DISCOUNT_ERROR_FIELDS[`GIFT_CARD_DISCOUNT_CODE_${code}`]?.length).toBeGreaterThan(0);
    });
  });
});
