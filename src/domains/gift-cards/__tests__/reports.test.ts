import type { GiftCardMarginItemOutputDTOV1 } from '@/api/generated/api';

import { it, expect, describe } from 'vitest';

import { sumMargins } from '@/pages/gift-cards/reports/utils';

// ----------------------------------------------------------------------

const row = (over: Partial<GiftCardMarginItemOutputDTOV1>) =>
  ({
    brand_name: 'Steam',
    country_code: 'US',
    order_count: 1,
    orders_without_cost: 0,
    settled_usdt: '0',
    refunded_usdt: '0',
    revenue_fees_usdt: '0',
    tax_usdt: '0',
    discount_usdt: '0',
    cost_usdt: '0',
    margin_usdt: '0',
    ...over,
  }) as GiftCardMarginItemOutputDTOV1;

describe('sumMargins', () => {
  // One 100 USDT card at a 4% fee and 10% tax: settled 104.40, of which 0.40 is tax.
  const taxed = row({
    settled_usdt: '104.40',
    revenue_fees_usdt: '4.00',
    tax_usdt: '0.40',
    cost_usdt: '99.00',
    margin_usdt: '5.00',
  });
  const untaxed = row({
    country_code: 'GB',
    order_count: 2,
    settled_usdt: '52.00',
    revenue_fees_usdt: '2.00',
    cost_usdt: '49.50',
    margin_usdt: '2.50',
  });

  it('totals the tax as its own column', () => {
    expect(sumMargins([taxed, untaxed]).tax_usdt).toBe('0.4');
    expect(sumMargins([untaxed]).tax_usdt).toBe('0');
  });

  it('adds up what the API sent and derives nothing: margin stays net of tax', () => {
    const totals = sumMargins([taxed, untaxed]);
    expect(totals).toMatchObject({
      order_count: 3,
      settled_usdt: '156.4',
      revenue_fees_usdt: '6',
      cost_usdt: '148.5',
      margin_usdt: '7.5',
    });
  });

  it('keeps decimal strings exact', () => {
    const totals = sumMargins([row({ tax_usdt: '0.1' }), row({ tax_usdt: '0.2' })]);
    expect(totals.tax_usdt).toBe('0.3');
  });

  it('is all zeros for an empty period', () => {
    expect(sumMargins([])).toMatchObject({ order_count: 0, tax_usdt: '0', margin_usdt: '0' });
  });
});
