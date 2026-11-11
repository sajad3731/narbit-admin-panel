import type { GiftCardDiscountCodeOutputDTOV1 } from '@/api/generated/api';
import type { DiscountFormValues } from '@/pages/gift-cards/discount-codes/schema';

import { it, expect, describe } from 'vitest';

import {
  getServerErrorFields,
  toCreateDiscountPayload,
  toDiscountFormValues,
  toDiscountListParams,
  toDiscountPayload,
} from '@/pages/gift-cards/discount-codes/form-mapper';
import { discountFormDefaults, getDiscountSchema } from '@/pages/gift-cards/discount-codes/schema';

// ----------------------------------------------------------------------

const t = (key: string) => key;

const valid: DiscountFormValues = {
  ...discountFormDefaults,
  code: 'YALDA20',
  title: 'Yalda campaign',
  discount_percent: '20',
};

const issuesOf = (
  values: DiscountFormValues,
  options: Parameters<typeof getDiscountSchema>[1] = { isEdit: false }
) => {
  const result = getDiscountSchema(t, options).safeParse(values);
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'));
};

const apiError = (code: string, status = 400) => ({
  response: { status, data: { error: code, detail: { code, message_fa: 'پیام' } } },
});

// ----------------------------------------------------------------------

describe('discount schema', () => {
  it('accepts the minimum: a code, a title and a percent', () => {
    expect(issuesOf(valid)).toEqual([]);
  });

  it('accepts a lower-case code, since it is upper-cased on save', () => {
    expect(issuesOf({ ...valid, code: 'yalda20' })).toEqual([]);
  });

  it('refuses a code outside the 3-32 `A-Z 0-9 _ -` rule, on create only', () => {
    expect(issuesOf({ ...valid, code: 'ab' })).toEqual(['code']);
    expect(issuesOf({ ...valid, code: 'has space' })).toEqual(['code']);
    expect(issuesOf({ ...valid, code: '' }, { isEdit: true })).toEqual([]);
  });

  it('refuses a full discount on the whole order but allows it on the fee', () => {
    expect(issuesOf({ ...valid, discount_percent: '100', target_type: 'TOTAL' })).toEqual([
      'discount_percent',
    ]);
    expect(issuesOf({ ...valid, discount_percent: '100', target_type: 'FEE' })).toEqual([]);
  });

  it.each(['0', '-5', '100.5', 'abc'])('refuses the percent %s', (discount_percent) => {
    expect(issuesOf({ ...valid, discount_percent })).toEqual(['discount_percent']);
  });

  it('refuses an expiry that is not after the start', () => {
    const started_at = new Date(2026, 10, 10, 9, 0);
    expect(issuesOf({ ...valid, started_at, expires_at: new Date(2026, 10, 10, 9, 0) })).toEqual([
      'expires_at',
    ]);
    expect(issuesOf({ ...valid, started_at, expires_at: new Date(2026, 10, 10, 9, 1) })).toEqual(
      []
    );
  });

  it('refuses zero or fractional rials and limits below 1', () => {
    expect(issuesOf({ ...valid, max_discount_irr: '0' })).toEqual(['max_discount_irr']);
    expect(issuesOf({ ...valid, min_order_irr: '10.5' })).toEqual(['min_order_irr']);
    expect(issuesOf({ ...valid, max_uses_per_user: '0' })).toEqual(['max_uses_per_user']);
    expect(issuesOf({ ...valid, max_users: '3' })).toEqual([]);
  });

  it('takes each user action once, and a window that runs forward', () => {
    const row = { action_type: 'TRADED', from_at: null, to_at: null } as const;
    expect(issuesOf({ ...valid, user_conditions: [row, row] })).toEqual([
      'user_conditions.1.action_type',
    ]);
    expect(
      issuesOf({ ...valid, user_conditions: [{ action_type: '', from_at: null, to_at: null }] })
    ).toEqual(['user_conditions.0.action_type']);
    expect(
      issuesOf({
        ...valid,
        user_conditions: [
          { ...row, from_at: new Date(2026, 10, 10), to_at: new Date(2026, 10, 9) },
        ],
      })
    ).toEqual(['user_conditions.0.to_at']);
  });

  it('blocks a save while an archived brand is still selected', () => {
    const values = { ...valid, gift_card_brand_uuids: ['live', 'gone'] };
    const options = { isEdit: true, archivedBrandIds: ['gone'] };
    expect(issuesOf(values, options)).toEqual(['gift_card_brand_uuids']);
    expect(issuesOf({ ...values, gift_card_brand_uuids: ['live'] }, options)).toEqual([]);
  });
});

// ----------------------------------------------------------------------

describe('discount payload', () => {
  it('sends every optional field, as null when empty: the PUT is a full replace', () => {
    expect(toDiscountPayload(valid)).toEqual({
      title: 'Yalda campaign',
      description: null,
      discount_rate: '0.2',
      target_type: 'FEE',
      max_discount_irr: null,
      min_order_irr: null,
      started_at: null,
      expires_at: null,
      status_type: 'ACTIVE',
      audience_type: 'ALL',
      is_first_order_only: false,
      max_uses_per_user: null,
      max_users: null,
      user_conditions: [],
      country_codes: [],
      gift_card_brand_uuids: [],
    });
  });

  it('leaves the code out of an update and upper-cases it on create', () => {
    expect(toDiscountPayload({ ...valid, code: 'x' })).not.toHaveProperty('code');
    expect(toCreateDiscountPayload({ ...valid, code: ' yalda20 ' }).code).toBe('YALDA20');
  });

  it('pins picker values to Tehran time, whatever zone the browser runs in', () => {
    const payload = toDiscountPayload({
      ...valid,
      started_at: new Date(2026, 10, 10, 9, 30),
      expires_at: new Date(2026, 10, 20, 23, 59),
      user_conditions: [
        { action_type: 'DEPOSITED', from_at: new Date(2026, 9, 1, 0, 0), to_at: null },
      ],
    });
    expect(payload.started_at).toBe('2026-11-10T09:30:00+03:30');
    expect(payload.expires_at).toBe('2026-11-20T23:59:00+03:30');
    expect(payload.user_conditions).toEqual([
      { action_type: 'DEPOSITED', from_at: '2026-10-01T00:00:00+03:30', to_at: null },
    ]);
  });

  it('maps the switch, limits and amounts', () => {
    const payload = toDiscountPayload({
      ...valid,
      is_active: false,
      max_discount_irr: '500000',
      max_uses_per_user: '2',
      max_users: '100',
    });
    expect(payload).toMatchObject({
      status_type: 'INACTIVE',
      max_discount_irr: '500000',
      max_uses_per_user: 2,
      max_users: 100,
    });
  });
});

describe('discount form values', () => {
  const code = {
    gift_card_discount_code_uuid: 'c1',
    code: 'YALDA20',
    title: 'Yalda campaign',
    description: null,
    discount_rate: '0.200000000000000000',
    target_type: 'TOTAL',
    max_discount_irr: '500000.000000000000000000',
    min_order_irr: null,
    started_at: '2026-11-10T06:00:00Z',
    expires_at: null,
    status_type: 'ACTIVE',
    audience_type: 'SPECIFIC',
    is_first_order_only: true,
    max_uses_per_user: 1,
    max_users: null,
    user_conditions: [{ action_type: 'REGISTERED', from_at: null, to_at: null }],
    country_codes: ['US'],
    brands: [
      { gift_card_brand_uuid: 'b1', name: 'Steam', name_fa: 'استیم', is_archived: false },
      { gift_card_brand_uuid: 'b2', name: 'Old', name_fa: 'قدیمی', is_archived: true },
    ],
  } as unknown as GiftCardDiscountCodeOutputDTOV1;

  it('reads a code back into what the admin would have typed', () => {
    const values = toDiscountFormValues(code);
    expect(values).toMatchObject({
      discount_percent: '20',
      max_discount_irr: '500000',
      min_order_irr: '',
      max_uses_per_user: '1',
      max_users: '',
      is_active: true,
      // Archived brands stay selected so the form can flag them.
      gift_card_brand_uuids: ['b1', 'b2'],
    });
  });

  it('survives a round trip: an untouched edit sends the same window back', () => {
    const payload = toDiscountPayload(toDiscountFormValues(code));
    // 06:00 UTC is 09:30 in Tehran.
    expect(payload.started_at).toBe('2026-11-10T09:30:00+03:30');
    expect(payload).toMatchObject({
      discount_rate: '0.2',
      target_type: 'TOTAL',
      audience_type: 'SPECIFIC',
      is_first_order_only: true,
      country_codes: ['US'],
    });
  });
});

// ----------------------------------------------------------------------

describe('server errors on the form', () => {
  it('puts a taken code under the code field', () => {
    expect(
      getServerErrorFields(apiError('GIFT_CARD_DISCOUNT_CODE_ALREADY_EXISTS', 409), valid)
    ).toEqual(['code']);
  });

  it('marks only the amount the admin filled in', () => {
    const error = apiError('GIFT_CARD_DISCOUNT_CODE_AMOUNT_INVALID');
    expect(getServerErrorFields(error, { ...valid, min_order_irr: '5' })).toEqual([
      'min_order_irr',
    ]);
    expect(getServerErrorFields(error, valid)).toEqual(['max_discount_irr', 'min_order_irr']);
  });

  it('names no field for an error it does not know', () => {
    expect(getServerErrorFields(apiError('SOMETHING_ELSE'), valid)).toEqual([]);
  });
});

describe('discount list params', () => {
  it('leaves empty filters out entirely', () => {
    const params = toDiscountListParams({ code: '', status_types: [], include_deleted: true });
    expect(Object.values(params).filter((value) => value !== undefined)).toEqual([]);
  });

  it('turns typed percentages into rates and the yes/no into a boolean', () => {
    expect(
      toDiscountListParams({
        code: ' yalda ',
        percent_from: '10',
        percent_to: '25',
        first_order: 'no',
        max_users_from: '5',
        include_deleted: false,
        target_types: ['FEE'],
      })
    ).toMatchObject({
      code: 'yalda',
      discount_rate_from: '0.1',
      discount_rate_to: '0.25',
      is_first_order_only: false,
      max_users_from: 5,
      include_deleted: false,
      target_types: ['FEE'],
    });
  });
});
