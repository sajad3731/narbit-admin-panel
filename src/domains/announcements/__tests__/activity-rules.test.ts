import type { RuleSummaryContext } from '../utils/rule-summary';

import { it, expect, describe } from 'vitest';

import faCommon from '@/locales/langs/fa/common.json';

import { normalizeRuleCatalog } from '../utils/rule-catalog';
import { summarizeLeaf, summarizeRule } from '../utils/rule-summary';
import { CAMPAIGN_UUID, ACTIVITY_CATALOG_RESPONSE } from './fixtures';
import {
  withField,
  withParam,
  withParams,
  createLeaf,
  createGroup,
  serializeRule,
  deserializeRule,
  validateRuleTree,
  type RuleLeafModel,
} from '../utils/rule-tree';

// ----------------------------------------------------------------------
// Round-2 activity conditions (admin endpoint spec §3.3), built the way the UI
// builds them: pick a field (suggestions land here), then edit params one by
// one through `withParam`.

const catalog = normalizeRuleCatalog(ACTIVITY_CATALOG_RESPONSE);
const spec = (field: string) => catalog.get(field)!;

const newLeaf = (field: string, patch: Partial<RuleLeafModel> = {}): RuleLeafModel => ({
  ...withField(createLeaf(), spec(field)),
  ...patch,
});

const setParam = (leaf: RuleLeafModel, name: string, value: unknown) =>
  withParam(leaf, spec(leaf.field), name, value as never).leaf;

const issueOf = (leaf: RuleLeafModel) => validateRuleTree(leaf, catalog).get(leaf.id) ?? null;

// Spec §3.4 verbatim.
const WORKED_EXAMPLE = {
  op: 'AND',
  children: [
    { field: 'kyc_level', operator: 'EQ', value: 'TWO' },
    {
      field: 'crypto_deposit',
      operator: 'GTE',
      value: '100',
      params: {
        metric: 'TOTAL_AMOUNT',
        currency_types: ['USDT'],
        status_types: ['CREDITED'],
        created_within_days: 30,
      },
    },
    {
      op: 'NOT',
      child: {
        field: 'campaign_membership',
        operator: 'EQ',
        value: true,
        params: { campaign_uuid: CAMPAIGN_UUID, membership: 'PARTICIPANT' },
      },
    },
    {
      field: 'otc_trade',
      operator: 'EQ',
      value: 0,
      params: { metric: 'COUNT', status_types: ['COMPLETED'] },
    },
  ],
};

const buildWorkedExample = () => {
  let deposit = newLeaf('crypto_deposit', { operator: 'GTE' });
  deposit = setParam(deposit, 'metric', 'TOTAL_AMOUNT');
  deposit = setParam(deposit, 'currency_types', ['USDT']);
  // status_types: the suggested CREDITED is already there.
  deposit = withParams(deposit, spec('crypto_deposit'), { created_within_days: 30 }).leaf;
  deposit = { ...deposit, value: '100' };

  let campaign = newLeaf('campaign_membership', { operator: 'EQ', value: true, negated: true });
  campaign = setParam(campaign, 'campaign_uuid', CAMPAIGN_UUID);
  campaign = setParam(campaign, 'membership', 'PARTICIPANT');

  let otc = newLeaf('otc_trade', { operator: 'EQ' });
  otc = setParam(otc, 'metric', 'COUNT');
  otc = { ...otc, value: 0 };

  return createGroup('AND', [
    newLeaf('kyc_level', { operator: 'EQ', value: 'TWO' }),
    deposit,
    campaign,
    otc,
  ]);
};

describe('activity conditions — serialisation', () => {
  it('builds the spec §3.4 worked example byte for byte', () => {
    const tree = buildWorkedExample();

    expect(validateRuleTree(tree, catalog).size).toBe(0);
    expect(JSON.stringify(serializeRule(tree))).toBe(JSON.stringify(WORKED_EXAMPLE));
  });

  it('round-trips the worked example through the editing model', () => {
    expect(serializeRule(deserializeRule(WORKED_EXAMPLE as never))).toEqual(WORKED_EXAMPLE);
  });

  it('accepts a condition with only field, operator and value', () => {
    // Suggested statuses cleared → "any status"; metric left to the server default.
    let leaf = newLeaf('crypto_deposit', { operator: 'GTE', value: 3 });
    leaf = setParam(leaf, 'status_types', []);

    expect(issueOf(leaf)).toBeNull();
    expect(serializeRule(leaf)).toEqual({ field: 'crypto_deposit', operator: 'GTE', value: 3 });
  });

  it('strips null, "" and [] params from the payload', () => {
    const leaf = newLeaf('crypto_deposit', {
      operator: 'GTE',
      value: 1,
      params: {
        metric: '',
        currency_types: [],
        status_types: null,
        created_from: '',
        created_to: undefined,
        created_within_days: 7,
      },
    });
    expect(serializeRule(leaf)).toEqual({
      field: 'crypto_deposit',
      operator: 'GTE',
      value: 1,
      params: { created_within_days: 7 },
    });
  });

  it('drops a half-filled market row instead of sending it', () => {
    const leaf = newLeaf('otc_trade', {
      operator: 'GTE',
      value: 1,
      params: { markets: [{ base_currency_type: 'BTC', quote_currency_type: '' }] },
    });
    expect(serializeRule(leaf)).not.toHaveProperty('params.markets');
  });
});

describe('activity conditions — suggestions', () => {
  it('preselects suggested statuses on a new condition only', () => {
    expect(newLeaf('crypto_deposit').params.status_types).toEqual(['CREDITED']);
  });

  it('never re-adds a cleared suggestion when the saved rule is edited', () => {
    let leaf = newLeaf('crypto_deposit', { operator: 'GTE', value: 2 });
    leaf = setParam(leaf, 'status_types', []);
    const saved = serializeRule(leaf);

    // Reload, then edit something else.
    const reloaded = deserializeRule(saved) as RuleLeafModel;
    const edited = setParam({ ...reloaded, value: 5 }, 'metric', 'COUNT');

    expect(edited.params.status_types).toBeUndefined();
    expect(serializeRule(edited)).toEqual({
      field: 'crypto_deposit',
      operator: 'GTE',
      value: 5,
      params: { metric: 'COUNT' },
    });
  });
});

describe('activity conditions — metric rules', () => {
  it('needs exactly one coin for TOTAL_AMOUNT and clears extra coins on the switch', () => {
    let leaf = newLeaf('crypto_deposit', { operator: 'GTE', value: 3 });
    leaf = setParam(leaf, 'currency_types', ['USDT', 'BTC']);
    expect(issueOf(leaf)).toBeNull(); // COUNT over two coins is fine.

    const { leaf: next, cleared } = withParam(
      leaf,
      spec('crypto_deposit'),
      'metric',
      'TOTAL_AMOUNT'
    );
    expect(cleared).toEqual(['currency_types']);
    expect(next.params.currency_types).toEqual([]);
    // The count 3 becomes the decimal string a sum compares to.
    expect(next.value).toBe('3');
    expect(issueOf(next)).toBe('param-required');

    expect(issueOf(setParam(next, 'currency_types', ['USDT']))).toBeNull();
  });

  it('keeps a single coin when switching to TOTAL_AMOUNT', () => {
    let leaf = newLeaf('crypto_deposit', { operator: 'GTE', value: 3 });
    leaf = setParam(leaf, 'currency_types', ['USDT']);
    const { leaf: next, cleared } = withParam(
      leaf,
      spec('crypto_deposit'),
      'metric',
      'TOTAL_AMOUNT'
    );
    expect(cleared).toEqual([]);
    expect(next.params.currency_types).toEqual(['USDT']);
  });

  it('flags a stored rule with two coins under TOTAL_AMOUNT', () => {
    const leaf = deserializeRule({
      field: 'crypto_deposit',
      operator: 'GTE',
      value: '1',
      params: { metric: 'TOTAL_AMOUNT', currency_types: ['USDT', 'BTC'] },
    }) as RuleLeafModel;
    expect(issueOf(leaf)).toBe('param-single');
  });

  it('needs exactly one market for TOTAL_BASE_AMOUNT', () => {
    const btc = { base_currency_type: 'BTC', quote_currency_type: 'USDT' };
    const eth = { base_currency_type: 'ETH', quote_currency_type: 'USDT' };
    let leaf = newLeaf('otc_trade', { operator: 'GTE', value: 1 });
    leaf = setParam(leaf, 'markets', [btc, eth]);

    const { leaf: next, cleared } = withParam(
      leaf,
      spec('otc_trade'),
      'metric',
      'TOTAL_BASE_AMOUNT'
    );
    expect(cleared).toEqual(['markets']);
    expect(issueOf(next)).toBe('param-required');
    expect(issueOf({ ...setParam(next, 'markets', [btc]), value: '0.5' })).toBeNull();
  });

  it('clears participation statuses when membership moves to AUDIENCE', () => {
    let leaf = newLeaf('campaign_membership', { operator: 'EQ', value: true });
    leaf = setParam(leaf, 'participation_status_types', ['PAID']);
    const { leaf: next, cleared } = withParam(
      leaf,
      spec('campaign_membership'),
      'membership',
      'AUDIENCE'
    );
    expect(cleared).toEqual(['participation_status_types']);
    expect(serializeRule(next)).toEqual({
      field: 'campaign_membership',
      operator: 'EQ',
      value: true,
      params: { membership: 'AUDIENCE' },
    });
  });

  it('treats a COUNT value as a whole number', () => {
    expect(issueOf(newLeaf('user_event', { operator: 'GTE', value: '2.5' }))).toBe('value-invalid');
    expect(issueOf(newLeaf('user_event', { operator: 'GTE', value: 2 }))).toBeNull();
  });
});

describe('activity conditions — date filter', () => {
  it('refuses both date forms at once', () => {
    const leaf = newLeaf('user_event', {
      operator: 'GTE',
      value: 1,
      params: { created_within_days: 30, created_from: '2026-10-01T00:00:00+03:30' },
    });
    expect(issueOf(leaf)).toBe('date-filter-both');
  });

  it('keeps created_within_days inside the catalog range', () => {
    const at = (days: number) =>
      issueOf(
        newLeaf('user_event', { operator: 'GTE', value: 1, params: { created_within_days: days } })
      );
    expect(at(0)).toBe('param-invalid');
    expect(at(3651)).toBe('param-invalid');
    expect(at(3650)).toBeNull();
  });
});

// ----------------------------------------------------------------------

/** The real Persian copy, with i18next-style `{{name}}` interpolation. */
const lookup = (key: string): string | undefined =>
  key.split('.').reduce<any>((node, part) => node?.[part], faCommon);

const summary: RuleSummaryContext = {
  t: (key, options = {}) => {
    const template = lookup(key) ?? (options.defaultValue as string) ?? key;
    return template.replace(/\{\{(\w+)\}\}/g, (_, name) => String(options[name] ?? ''));
  },
  campaignName: (uuid) => (uuid === CAMPAIGN_UUID ? 'جشنواره پاییز' : null),
  formatDate: (iso) => iso.slice(0, 10),
};

describe('readable summaries', () => {
  it('omits empty filters', () => {
    let leaf = newLeaf('crypto_deposit', { operator: 'GTE', value: 3 });
    leaf = setParam(leaf, 'status_types', []);
    expect(summarizeLeaf(leaf, catalog, summary)).toBe('واریز رمزارز: حداقل 3\u200f بار');
  });

  it('names the coin, the statuses and the window of the worked example', () => {
    const deposit = buildWorkedExample().children[1] as RuleLeafModel;
    expect(summarizeLeaf(deposit, catalog, summary)).toBe(
      'واریز رمزارز: حداقل 100\u200f USDT (واریزشده) در 30 روز گذشته'
    );
  });

  it('says "any campaign" when no campaign is picked', () => {
    const leaf = newLeaf('campaign_membership', { operator: 'EQ', value: true });
    expect(summarizeLeaf(leaf, catalog, summary)).toBe('شرکت‌کننده در هر کمپینی');
  });

  it('names the campaign and the negation', () => {
    const leaf = buildWorkedExample().children[2] as RuleLeafModel;
    expect(summarizeLeaf(leaf, catalog, summary)).toBe('نه شرکت‌کننده در کمپین «جشنواره پاییز»');
  });

  it('joins the whole tree with its connectives', () => {
    expect(summarizeRule(buildWorkedExample(), catalog, summary)).toBe(
      [
        'سطح احراز هویت برابر سطح دو',
        'واریز رمزارز: حداقل 100\u200f USDT (واریزشده) در 30 روز گذشته',
        'نه شرکت‌کننده در کمپین «جشنواره پاییز»',
        'معامله OTC: برابر 0\u200f بار (تکمیل‌شده)',
      ].join(' و ')
    );
  });
});
