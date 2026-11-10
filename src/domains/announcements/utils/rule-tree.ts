import type { RuleParams, RuleCatalog, RuleFieldSpec } from './rule-catalog';
import type {
  RuleNodeDTO,
  RuleLeafDTO,
  RuleMarketDTO,
  RuleLeafValue,
  RuleParamValue,
} from '../api/types';

import { toEnglishDigits } from '@/utils/number/digits';

import {
  METRIC_PARAM,
  isEmptyParam,
  isCountMetric,
  paramApplies,
  operatorArity,
  paramRequired,
  CREATED_TO_PARAM,
  CREATED_FROM_PARAM,
  clearInvalidParams,
  singleValueParamName,
  CREATED_WITHIN_DAYS_PARAM,
} from './rule-catalog';

// ----------------------------------------------------------------------
// Editing model for `audience_rule` (spec §5.1). Every node carries a stable id
// (React keys, error placement, reordering) and a `negated` flag that stands for
// the `{"op": "NOT", "child": …}` wrapper. Values are kept in their API form
// already (datetime as a Tehran ISO string, decimal as a string, a COUNT as a
// number), so serialisation needs no catalog and the form's dirty check
// compares plain data. Empty params (null, "" or []) mean "any" and are left
// out of the payload; the server applies its own default to them.

export const RULE_MAX_DEPTH = 5;
export const RULE_MAX_LEAVES = 20;

export type GroupOp = 'AND' | 'OR';

/** `''` / `[]` / `['', '']` while the admin has not picked a value yet. */
export type RuleDraftValue = RuleLeafValue | '' | null;

export interface RuleLeafModel {
  id: string;
  kind: 'leaf';
  negated: boolean;
  field: string;
  operator: string;
  value: RuleDraftValue;
  params: RuleParams;
}

export interface RuleGroupModel {
  id: string;
  kind: 'group';
  negated: boolean;
  op: GroupOp;
  children: RuleNodeModel[];
}

export type RuleNodeModel = RuleLeafModel | RuleGroupModel;

// ----------------------------------------------------------------------
// Factories

let idSeq = 0;
export const newRuleNodeId = () => {
  idSeq += 1;
  return `rule-${idSeq}-${Math.random().toString(36).slice(2, 7)}`;
};

export const defaultRuleValue = (spec: RuleFieldSpec | undefined, operator: string) => {
  const arity = operatorArity(operator);
  if (arity === 'many') return [];
  if (arity === 'range') return ['', ''];
  if (spec?.kind === 'bool') return true;
  return '';
};

/**
 * A new condition. Params start empty in catalog order — except `suggested`
 * ones, preselected here and only here: a stored rule is never topped up with
 * suggestions, so a cleared filter stays "any".
 */
export const createLeaf = (spec?: RuleFieldSpec): RuleLeafModel => {
  const operator = spec?.operators[0] ?? '';
  return {
    id: newRuleNodeId(),
    kind: 'leaf',
    negated: false,
    field: spec?.field ?? '',
    operator,
    value: defaultRuleValue(spec, operator),
    params: Object.fromEntries(
      (spec?.params ?? []).map((p) => [
        p.name,
        p.suggested !== null ? structuredClone(p.suggested) : p.multi ? [] : '',
      ])
    ),
  };
};

export const createGroup = (
  op: GroupOp = 'AND',
  children: RuleNodeModel[] = []
): RuleGroupModel => ({
  id: newRuleNodeId(),
  kind: 'group',
  negated: false,
  op,
  children,
});

/** A new rule starts as an AND group holding one empty condition. */
export const createEmptyRule = () => createGroup('AND', [createLeaf()]);

/** Re-point a leaf at another field: first operator, empty value and params. */
export const withField = (leaf: RuleLeafModel, spec: RuleFieldSpec): RuleLeafModel => ({
  ...createLeaf(spec),
  id: leaf.id,
  negated: leaf.negated,
});

/** Keep the value while the operator takes the same number of values. */
export const withOperator = (
  leaf: RuleLeafModel,
  operator: string,
  spec: RuleFieldSpec | undefined
): RuleLeafModel => ({
  ...leaf,
  operator,
  value:
    operatorArity(operator) === operatorArity(leaf.operator)
      ? leaf.value
      : defaultRuleValue(spec, operator),
});

/** COUNT compares an integer, every sum a decimal string — move the value across. */
const valueForMetric = (value: RuleDraftValue, count: boolean): RuleDraftValue => {
  if (Array.isArray(value) || typeof value === 'boolean') return value;
  if (value === '' || value === null) return '';
  const text = toEnglishDigits(String(value).trim());
  if (!count) return text;
  return /^\d+$/.test(text) ? Number(text) : '';
};

/**
 * Set one param and drop whatever the change made invalid (a filter outside
 * the new metric, statuses that only apply to another membership, a second
 * coin where the metric needs one). `cleared` names those for a notice.
 */
export function withParams(
  leaf: RuleLeafModel,
  spec: RuleFieldSpec,
  patch: RuleParams
): { leaf: RuleLeafModel; cleared: string[] } {
  const { params, cleared } = clearInvalidParams(spec, { ...leaf.params, ...patch });
  const next = { ...leaf, params };
  if (METRIC_PARAM in patch) {
    next.value = valueForMetric(leaf.value, isCountMetric(spec, params));
  }
  return { leaf: next, cleared: cleared.filter((n) => !(n in patch)) };
}

export const withParam = (
  leaf: RuleLeafModel,
  spec: RuleFieldSpec,
  name: string,
  value: RuleParamValue | null
) => withParams(leaf, spec, { [name]: value ?? '' });

// ----------------------------------------------------------------------
// Serialisation — key order matches spec §5.1 so the payload is byte-for-byte
// the documented tree.

const normalizeValue = (value: RuleDraftValue): RuleLeafValue => {
  if (typeof value === 'string') return toEnglishDigits(value.trim());
  if (Array.isArray(value)) {
    return value.map((v) => (typeof v === 'string' ? toEnglishDigits(v.trim()) : v));
  }
  return value ?? '';
};

const isMarket = (v: unknown): v is RuleMarketDTO =>
  !!v && typeof v === 'object' && 'base_currency_type' in v;

const normalizeParam = (value: RuleParamValue): RuleParamValue => {
  if (typeof value === 'string') return toEnglishDigits(value.trim());
  if (Array.isArray(value)) {
    // A market row the admin has not finished is not a filter yet.
    return (value as unknown[])
      .filter((v) => !isMarket(v) || (v.base_currency_type && v.quote_currency_type))
      .map((v) => (typeof v === 'string' ? toEnglishDigits(v.trim()) : v)) as RuleParamValue;
  }
  return value;
};

/** Normalised params with every empty one (null, "", []) left out. */
export const compactParams = (params: RuleParams): Record<string, RuleParamValue> =>
  Object.fromEntries(
    Object.entries(params)
      .filter((entry): entry is [string, RuleParamValue] => !isEmptyParam(entry[1]))
      .map(([k, v]) => [k, normalizeParam(v)] as const)
      .filter(([, v]) => !isEmptyParam(v))
  );

const serializeLeaf = (leaf: RuleLeafModel): RuleLeafDTO => {
  const params = compactParams(leaf.params);
  return {
    field: leaf.field,
    operator: leaf.operator,
    value: normalizeValue(leaf.value),
    ...(Object.keys(params).length ? { params } : {}),
  };
};

export function serializeRule(node: RuleNodeModel): RuleNodeDTO {
  const inner: RuleNodeDTO =
    node.kind === 'leaf'
      ? serializeLeaf(node)
      : { op: node.op, children: node.children.map(serializeRule) };

  return node.negated ? { op: 'NOT', child: inner } : inner;
}

export function deserializeRule(dto: RuleNodeDTO): RuleNodeModel {
  if ('op' in dto && dto.op === 'NOT') {
    const inner = deserializeRule(dto.child);
    // A NOT directly around another NOT has no flag to land on; keep it as a
    // negated one-child group so the meaning survives.
    return inner.negated
      ? { ...createGroup('AND', [inner]), negated: true }
      : { ...inner, negated: true };
  }
  if ('op' in dto) {
    return {
      ...createGroup(dto.op, (dto.children ?? []).map(deserializeRule)),
    };
  }
  return {
    id: newRuleNodeId(),
    kind: 'leaf',
    negated: false,
    field: dto.field,
    operator: dto.operator,
    value: dto.value,
    params: { ...(dto.params ?? {}) },
  };
}

// ----------------------------------------------------------------------
// Limits — measured on the serialised shape, so a NOT counts as a level the
// same way it does for the backend's depth check.

export function ruleDepth(node: RuleNodeModel): number {
  const own = node.kind === 'leaf' ? 1 : 1 + Math.max(0, ...node.children.map((c) => ruleDepth(c)));
  return node.negated ? own + 1 : own;
}

export function ruleLeafCount(node: RuleNodeModel): number {
  return node.kind === 'leaf' ? 1 : node.children.reduce((n, c) => n + ruleLeafCount(c), 0);
}

export const withinRuleLimits = (tree: RuleNodeModel) =>
  ruleDepth(tree) <= RULE_MAX_DEPTH && ruleLeafCount(tree) <= RULE_MAX_LEAVES;

// ----------------------------------------------------------------------
// Immutable edits. Each returns a new tree; the builder only commits one that
// still passes `withinRuleLimits`, which is how the limits are enforced.

const mapTree = (
  node: RuleNodeModel,
  fn: (n: RuleNodeModel) => RuleNodeModel | null
): RuleNodeModel | null => {
  const self = fn(node);
  if (!self || self.kind === 'leaf') return self;

  const children = self.children
    .map((child) => mapTree(child, fn))
    .filter((c): c is RuleNodeModel => c !== null);
  return children.length === self.children.length &&
    children.every((c, i) => c === self.children[i])
    ? self
    : { ...self, children };
};

export const findRuleNode = (tree: RuleNodeModel, id: string): RuleNodeModel | null => {
  if (tree.id === id) return tree;
  if (tree.kind === 'leaf') return null;
  for (const child of tree.children) {
    const hit = findRuleNode(child, id);
    if (hit) return hit;
  }
  return null;
};

export const updateRuleNode = (
  tree: RuleNodeModel,
  id: string,
  update: (node: RuleNodeModel) => RuleNodeModel
) => mapTree(tree, (n) => (n.id === id ? update(n) : n)) ?? tree;

export const toggleRuleNegation = (tree: RuleNodeModel, id: string) =>
  updateRuleNode(tree, id, (n) => ({ ...n, negated: !n.negated }));

export const addRuleChild = (tree: RuleNodeModel, groupId: string, child: RuleNodeModel) =>
  updateRuleNode(tree, groupId, (n) =>
    n.kind === 'group' ? { ...n, children: [...n.children, child] } : n
  );

/**
 * Remove a node. A non-root group left without children goes with it — an
 * empty group is invalid and has nothing left to edit. The root stays.
 */
export function removeRuleNode(tree: RuleNodeModel, id: string): RuleNodeModel {
  if (tree.id === id) return tree;

  const prune = (node: RuleNodeModel, isRoot: boolean): RuleNodeModel | null => {
    if (node.kind === 'leaf') return node;
    const children = node.children
      .filter((c) => c.id !== id)
      .map((c) => prune(c, false))
      .filter((c): c is RuleNodeModel => c !== null);
    if (!isRoot && children.length === 0) return null;
    return { ...node, children };
  };

  return prune(tree, true) ?? tree;
}

export function moveRuleNode(tree: RuleNodeModel, id: string, delta: -1 | 1): RuleNodeModel {
  return (
    mapTree(tree, (n) => {
      if (n.kind !== 'group') return n;
      const from = n.children.findIndex((c) => c.id === id);
      const to = from + delta;
      if (from === -1 || to < 0 || to >= n.children.length) return n;
      const children = [...n.children];
      [children[from], children[to]] = [children[to], children[from]];
      return { ...n, children };
    }) ?? tree
  );
}

/** Wrap a lone root condition into an AND group so siblings can be added. */
export const wrapRootInGroup = (tree: RuleNodeModel): RuleGroupModel =>
  tree.kind === 'group' ? tree : createGroup('AND', [tree]);

// ----------------------------------------------------------------------
// Validation against the catalog — the same rules as V-35, per node.

export type RuleIssue =
  | 'field-required'
  | 'unknown-field'
  | 'operator-invalid'
  | 'value-required'
  | 'value-invalid'
  | 'range-order'
  | 'param-required'
  | 'param-single'
  | 'param-invalid'
  | 'date-filter-both'
  | 'group-empty'
  | 'too-deep'
  | 'too-many-leaves';

// The backend refuses negative numbers for every decimal it compares.
const DECIMAL = /^\d+(\.\d+)?$/;
const INTEGER = /^\d+$/;

const isBlank = (v: unknown) => v === '' || v === null || v === undefined;

const checkScalar = (spec: RuleFieldSpec, v: unknown, count = false): RuleIssue | null => {
  if (isBlank(v)) return 'value-required';
  if (count) return INTEGER.test(toEnglishDigits(String(v).trim())) ? null : 'value-invalid';
  switch (spec.kind) {
    case 'bool':
      return typeof v === 'boolean' ? null : 'value-invalid';
    case 'decimal':
      return DECIMAL.test(toEnglishDigits(String(v).trim())) ? null : 'value-invalid';
    case 'datetime':
      return Number.isNaN(Date.parse(String(v))) ? 'value-invalid' : null;
    case 'enum':
      return spec.options.length && !spec.options.some((o) => o.value === String(v))
        ? 'value-invalid'
        : null;
    default:
      return null;
  }
};

const compareRange = (spec: RuleFieldSpec, a: unknown, b: unknown) => {
  if (spec.kind === 'decimal')
    return Number(toEnglishDigits(String(a))) - Number(toEnglishDigits(String(b)));
  if (spec.kind === 'datetime') return Date.parse(String(a)) - Date.parse(String(b));
  return 0;
};

const validateLeaf = (leaf: RuleLeafModel, catalog: RuleCatalog): RuleIssue | null => {
  if (!leaf.field) return 'field-required';
  const spec = catalog.get(leaf.field);
  if (!spec) return 'unknown-field';
  if (!spec.operators.includes(leaf.operator)) return 'operator-invalid';

  const arity = operatorArity(leaf.operator);
  if (arity === 'many') {
    if (!Array.isArray(leaf.value) || leaf.value.length === 0) return 'value-required';
    for (const v of leaf.value) {
      const issue = checkScalar(spec, v);
      if (issue) return issue;
    }
  } else if (arity === 'range') {
    if (!Array.isArray(leaf.value) || leaf.value.length !== 2) return 'value-required';
    for (const v of leaf.value) {
      const issue = checkScalar(spec, v);
      if (issue) return issue;
    }
    if (compareRange(spec, leaf.value[0], leaf.value[1]) > 0) return 'range-order';
  } else {
    const issue = checkScalar(spec, leaf.value, isCountMetric(spec, leaf.params));
    if (issue) return issue;
  }

  return validateParams(leaf.params, spec);
};

const inRange = (n: number, min: number | null, max: number | null) =>
  (min === null || n >= min) && (max === null || n <= max);

/** The param rules of §3.3 (V-39 – V-43) the UI can check before the server. */
function validateParams(params: RuleParams, spec: RuleFieldSpec): RuleIssue | null {
  const single = singleValueParamName(spec, params);

  for (const param of spec.params) {
    const value = params[param.name];
    if (!paramApplies(spec, param, params)) continue;
    if (isEmptyParam(value)) {
      if (paramRequired(spec, param, params)) return 'param-required';
      continue;
    }
    if (param.name === single && Array.isArray(value) && value.length !== 1) return 'param-single';
    if (param.kind === 'integer') {
      const text = toEnglishDigits(String(value).trim());
      if (!INTEGER.test(text) || !inRange(Number(text), param.min, param.max)) {
        return 'param-invalid';
      }
    }
    if (param.kind === 'market' && Array.isArray(value)) {
      if (
        !(value as unknown[]).every(
          (m) => isMarket(m) && m.base_currency_type && m.quote_currency_type
        )
      ) {
        return 'param-invalid';
      }
    }
  }

  if (spec.dateFilter) {
    const from = params[CREATED_FROM_PARAM];
    const to = params[CREATED_TO_PARAM];
    const hasRange = !isEmptyParam(from) || !isEmptyParam(to);
    if (hasRange && !isEmptyParam(params[CREATED_WITHIN_DAYS_PARAM])) return 'date-filter-both';
    if (
      !isEmptyParam(from) &&
      !isEmptyParam(to) &&
      Date.parse(String(from)) > Date.parse(String(to))
    ) {
      return 'range-order';
    }
  }
  return null;
}

/** Node id → first problem found on that node. Empty map = valid tree. */
export function validateRuleTree(tree: RuleNodeModel, catalog: RuleCatalog) {
  const issues = new Map<string, RuleIssue>();

  if (ruleDepth(tree) > RULE_MAX_DEPTH) issues.set(tree.id, 'too-deep');
  else if (ruleLeafCount(tree) > RULE_MAX_LEAVES) issues.set(tree.id, 'too-many-leaves');

  const walk = (node: RuleNodeModel) => {
    if (node.kind === 'leaf') {
      const issue = validateLeaf(node, catalog);
      if (issue) issues.set(node.id, issue);
      return;
    }
    if (node.children.length === 0 && !issues.has(node.id)) issues.set(node.id, 'group-empty');
    node.children.forEach(walk);
  };
  walk(tree);

  return issues;
}

// ----------------------------------------------------------------------
// 422 → node. The backend names the bad node by JSON path (V-35); its exact
// syntax is still open (OQ-5), so every common form is read:
//   `audience_rule.children[2].child` · `$.audience_rule.children[2]`
//   `/audience_rule/children/2/child` · FastAPI `loc` arrays.

export function parseRulePath(path: string | Array<string | number>): string[] {
  const segments = Array.isArray(path)
    ? path.map(String)
    : path
        .replace(/^\$\.?/, '')
        .replace(/\[(\d+)\]/g, '.$1')
        .split(/[./]/)
        .filter(Boolean);

  const start = segments.indexOf('audience_rule');
  return start === -1 ? segments.filter((s) => s !== 'body') : segments.slice(start + 1);
}

/**
 * Walk the path down the model and return the deepest node it names, or null
 * when the path does not start inside the tree at all.
 */
export function resolveRulePath(
  tree: RuleNodeModel,
  path: string | Array<string | number>
): { nodeId: string; rest: string[] } {
  const segments = parseRulePath(path);
  let node = tree;
  // While true we stand on the NOT wrapper of `node`, not on `node` itself.
  let onWrapper = node.negated;
  let i = 0;

  while (i < segments.length) {
    const seg = segments[i];
    if (seg === 'child' && onWrapper) {
      onWrapper = false;
      i += 1;
    } else if (seg === 'children' && !onWrapper && node.kind === 'group') {
      const child = node.children[Number(segments[i + 1])];
      if (!child) break;
      node = child;
      onWrapper = child.negated;
      i += 2;
    } else {
      break;
    }
  }

  return { nodeId: node.id, rest: segments.slice(i) };
}
