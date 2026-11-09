import { describe, expect, it } from 'vitest';

import { normalizeRuleCatalog } from '../utils/rule-catalog';
import { toTehranIso } from '../utils/tehran-time';
import {
  createLeaf,
  withField,
  createGroup,
  serializeRule,
  removeRuleNode,
  moveRuleNode,
  addRuleChild,
  deserializeRule,
  resolveRulePath,
  validateRuleTree,
  withinRuleLimits,
  toggleRuleNegation,
  RULE_MAX_LEAVES,
  type RuleLeafModel,
  type RuleNodeModel,
} from '../utils/rule-tree';
import { RULE_CATALOG_RESPONSE } from './fixtures';

const catalog = normalizeRuleCatalog(RULE_CATALOG_RESPONSE);
const spec = (field: string) => catalog.get(field)!;

/** Builds a leaf the way the UI does: pick a field, then operator/value/params. */
const leaf = (field: string, patch: Partial<RuleLeafModel>): RuleLeafModel => ({
  ...withField(createLeaf(), spec(field)),
  ...patch,
});

// Spec §5.1 verbatim.
const SPEC_EXAMPLE = {
  op: 'AND',
  children: [
    { field: 'kyc_level', operator: 'EQ', value: 'LEVEL_2' },
    { field: 'registered_at', operator: 'GTE', value: '2026-11-01T03:00:00+03:30' },
    { op: 'NOT', child: { field: 'has_referrer', operator: 'EQ', value: true } },
    { field: 'currency_balance', operator: 'GT', value: '0', params: { currency_type: 'USDT' } },
  ],
};

const buildSpecExample = () =>
  createGroup('AND', [
    leaf('kyc_level', { operator: 'EQ', value: 'LEVEL_2' }),
    // The picker hands back the wall clock the admin chose: 2026-11-01 03:00.
    leaf('registered_at', { operator: 'GTE', value: toTehranIso(new Date(2026, 10, 1, 3, 0))! }),
    leaf('has_referrer', { operator: 'EQ', value: true, negated: true }),
    leaf('currency_balance', { operator: 'GT', value: '0', params: { currency_type: 'USDT' } }),
  ]);

describe('rule builder serialisation', () => {
  it('produces exactly the spec §5.1 tree', () => {
    const tree = buildSpecExample();

    expect(validateRuleTree(tree, catalog).size).toBe(0);
    expect(serializeRule(tree)).toEqual(SPEC_EXAMPLE);
    // Same keys in the same order — byte-identical payload.
    expect(JSON.stringify(serializeRule(tree))).toBe(JSON.stringify(SPEC_EXAMPLE));
  });

  it('round-trips the spec tree through the editing model', () => {
    expect(serializeRule(deserializeRule(SPEC_EXAMPLE as never))).toEqual(SPEC_EXAMPLE);
  });

  it('normalises Persian digits in decimal values', () => {
    const node = leaf('currency_balance', {
      operator: 'GT',
      value: '۱۲.۵',
      params: { currency_type: 'USDT' },
    });
    expect(serializeRule(node)).toMatchObject({ value: '12.5' });
  });

  it('omits params when the field has none', () => {
    expect(serializeRule(leaf('has_referrer', { value: false }))).not.toHaveProperty('params');
  });
});

describe('rule builder limits', () => {
  it('refuses a 21st condition', () => {
    let tree: RuleNodeModel = createGroup(
      'AND',
      Array.from({ length: RULE_MAX_LEAVES }, () => leaf('has_referrer', {}))
    );
    expect(withinRuleLimits(tree)).toBe(true);
    tree = addRuleChild(tree, tree.id, leaf('has_referrer', {}));
    expect(withinRuleLimits(tree)).toBe(false);
  });

  it('counts NOT as a level when measuring depth', () => {
    // AND > OR > AND > OR > leaf = depth 5 …
    const inner = leaf('has_referrer', {});
    const tree = createGroup('AND', [
      createGroup('OR', [createGroup('AND', [createGroup('OR', [inner])])]),
    ]);
    expect(withinRuleLimits(tree)).toBe(true);
    // … and negating the leaf makes it 6.
    expect(withinRuleLimits(toggleRuleNegation(tree, inner.id))).toBe(false);
  });
});

describe('rule builder edits', () => {
  it('reorders siblings and drops a group emptied by a removal', () => {
    const a = leaf('has_referrer', {});
    const b = leaf('kyc_level', { value: 'LEVEL_1' });
    const lone = leaf('has_referrer', {});
    const sub = createGroup('OR', [lone]);
    const tree = createGroup('AND', [a, b, sub]);

    const moved = moveRuleNode(tree, b.id, -1);
    expect(moved.kind === 'group' && moved.children.map((c) => c.id)).toEqual([b.id, a.id, sub.id]);

    const pruned = removeRuleNode(tree, lone.id);
    expect(pruned.kind === 'group' && pruned.children.map((c) => c.id)).toEqual([a.id, b.id]);
  });

  it('flags incomplete leaves and empty root groups per node', () => {
    const bad = leaf('currency_balance', { operator: 'GT', value: 'abc' });
    const issues = validateRuleTree(createGroup('AND', [bad]), catalog);
    expect(issues.get(bad.id)).toBe('value-invalid');

    const empty = createGroup('AND', []);
    expect(validateRuleTree(empty, catalog).get(empty.id)).toBe('group-empty');
  });
});

describe('422 JSON path → node', () => {
  const tree = buildSpecExample();
  const [, , negated, balance] = tree.children;

  it.each([
    ['audience_rule.children[2].child', negated.id, []],
    ['$.audience_rule.children[3].value', balance.id, ['value']],
    ['/audience_rule/children/2', negated.id, []],
    [
      ['body', 'audience_rule', 'children', 3, 'params', 'currency_type'],
      balance.id,
      ['params', 'currency_type'],
    ],
  ] as const)('%s', (path, nodeId, rest) => {
    expect(resolveRulePath(tree, path as never)).toEqual({ nodeId, rest });
  });

  it('falls back to the root for a path outside the tree', () => {
    expect(resolveRulePath(tree, 'audience_rule.children[9]').nodeId).toBe(tree.id);
  });
});
