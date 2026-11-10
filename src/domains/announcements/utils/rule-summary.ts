import type { RuleMarketDTO } from '../api/types';
import type { RuleCatalog, RuleParamSpec, RuleFieldSpec } from './rule-catalog';
import type { RuleLeafModel, RuleNodeModel, RuleDraftValue } from './rule-tree';

import {
  filterParams,
  isEmptyParam,
  paramApplies,
  operatorArity,
  effectiveParam,
  effectiveMetric,
  metricParamOf,
  valueUnit,
  CREATED_TO_PARAM,
  CREATED_FROM_PARAM,
  singleValueParamName,
  CREATED_WITHIN_DAYS_PARAM,
} from './rule-catalog';

// ----------------------------------------------------------------------
// One readable line per condition and for the whole tree, e.g.
// "واریز رمزارز: حداقل 100 USDT (واریزشده) در ۳۰ روز گذشته". Every label comes
// from the catalog (fields, options) or the locale files (operators, units,
// connectives); empty filters are left out — they mean "any".

export interface RuleSummaryContext {
  t: (key: string, options?: Record<string, unknown>) => string;
  /** Campaign name for a `campaign_uuid`, when it is known yet. */
  campaignName: (uuid: string) => string | null;
  /** An API instant as the admin reads it (Jalali, Tehran wall clock). */
  formatDate: (iso: string) => string | null;
}

const K = 'announcement.rule-summary';

const optionLabel = (options: RuleParamSpec['options'], value: unknown) =>
  options.find((o) => o.value === String(value))?.label ?? String(value);

const formatScalar = (
  kind: RuleFieldSpec['kind'],
  options: RuleParamSpec['options'],
  value: unknown,
  ctx: RuleSummaryContext
): string => {
  if (value === '' || value === null || value === undefined) return '…';
  switch (kind) {
    case 'bool':
      return ctx.t(value ? 'yes' : 'no');
    case 'datetime':
      return ctx.formatDate(String(value)) ?? String(value);
    case 'enum':
      return optionLabel(options, value);
    case 'uuid':
      return ctx.campaignName(String(value)) ?? String(value);
    default:
      return String(value);
  }
};

const formatParam = (param: RuleParamSpec, value: unknown, ctx: RuleSummaryContext) => {
  if (param.kind === 'market' && Array.isArray(value)) {
    return (value as RuleMarketDTO[])
      .map((m) => `${m.base_currency_type}/${m.quote_currency_type}`)
      .join('، ');
  }
  const list = Array.isArray(value) ? value : [value];
  return list.map((v) => formatScalar(param.kind, param.options, v, ctx)).join('، ');
};

const formatValue = (spec: RuleFieldSpec, leaf: RuleLeafModel, ctx: RuleSummaryContext) => {
  const arity = operatorArity(leaf.operator);
  const list = Array.isArray(leaf.value) ? leaf.value : [];
  if (arity === 'many') {
    return list.length
      ? list.map((v) => formatScalar(spec.kind, spec.options, v, ctx)).join('، ')
      : '…';
  }
  if (arity === 'range') {
    return ctx.t(`${K}.between`, {
      from: formatScalar(spec.kind, spec.options, list[0], ctx),
      to: formatScalar(spec.kind, spec.options, list[1], ctx),
    });
  }
  return formatScalar(spec.kind, spec.options, leaf.value as RuleDraftValue, ctx);
};

const operatorText = (operator: string, ctx: RuleSummaryContext) =>
  ctx.t(`${K}.operator.${operator}`, {
    defaultValue: ctx.t(`announcement.operator.${operator}`, { defaultValue: operator }),
  });

const dateText = (leaf: RuleLeafModel, ctx: RuleSummaryContext) => {
  const days = leaf.params[CREATED_WITHIN_DAYS_PARAM];
  if (!isEmptyParam(days)) return ctx.t(`${K}.within-days`, { days });

  const from = leaf.params[CREATED_FROM_PARAM];
  const to = leaf.params[CREATED_TO_PARAM];
  const date = (v: unknown) => ctx.formatDate(String(v)) ?? String(v);
  if (!isEmptyParam(from) && !isEmptyParam(to)) {
    return ctx.t(`${K}.date-between`, { from: date(from), to: date(to) });
  }
  if (!isEmptyParam(from)) return ctx.t(`${K}.date-from`, { from: date(from) });
  if (!isEmptyParam(to)) return ctx.t(`${K}.date-to`, { to: date(to) });
  return '';
};

/** Non-empty filters that apply, minus the one already shown as the unit. */
const filterText = (
  spec: RuleFieldSpec,
  leaf: RuleLeafModel,
  skip: string | null,
  ctx: RuleSummaryContext
) => {
  const parts = filterParams(spec)
    .filter((p) => p.name !== skip && p.kind !== 'uuid' && paramApplies(spec, p, leaf.params))
    .filter((p) => !isEmptyParam(leaf.params[p.name]))
    .map((p) => formatParam(p, leaf.params[p.name], ctx));
  return parts.length ? ` (${parts.join(' · ')})` : '';
};

const unitText = (spec: RuleFieldSpec, leaf: RuleLeafModel, ctx: RuleSummaryContext) => {
  const unit = valueUnit(spec, leaf.params);
  if (!unit) return '';
  if (unit.kind !== 'currency') return ctx.t(`${K}.unit.${unit.kind}`);
  if (unit.code) return unit.code;
  // No coin picked yet: the metric's own name says what is summed.
  const metric = effectiveMetric(spec, leaf.params);
  const param = metricParamOf(spec);
  return metric && param ? optionLabel(param.options, metric) : '';
};

const join = (...parts: string[]) => parts.filter(Boolean).join(' ');

// ----------------------------------------------------------------------

/** "Campaign membership": membership, campaign (or "any campaign"), in / not in. */
function summarizeMembership(spec: RuleFieldSpec, leaf: RuleLeafModel, ctx: RuleSummaryContext) {
  const uuidParam = spec.params.find((p) => p.kind === 'uuid');
  const uuid = uuidParam ? leaf.params[uuidParam.name] : null;
  const campaign = isEmptyParam(uuid)
    ? ctx.t(`${K}.any-campaign`)
    : ctx.t(`${K}.campaign`, { name: ctx.campaignName(String(uuid)) ?? String(uuid) });

  // The single-choice enum param (membership) with its default applied.
  const choice = spec.params.find((p) => p.kind === 'enum' && !p.multi);
  const chosen = choice ? effectiveParam(spec, leaf.params, choice.name) : null;
  const membership = choice && chosen ? optionLabel(choice.options, chosen) : spec.label;

  const key = leaf.value === false ? 'not-in-campaign' : 'in-campaign';
  return (
    ctx.t(`${K}.${key}`, { membership, campaign }) +
    filterText(spec, leaf, choice?.name ?? null, ctx)
  );
}

export function summarizeLeaf(
  leaf: RuleLeafModel,
  catalog: RuleCatalog,
  ctx: RuleSummaryContext
): string {
  const spec = catalog.get(leaf.field);
  if (!spec || !leaf.operator) return ctx.t(`${K}.incomplete`);

  let text: string;
  if (spec.kind === 'bool' && spec.params.some((p) => p.kind === 'uuid')) {
    text = summarizeMembership(spec, leaf, ctx);
  } else if (metricParamOf(spec)) {
    const unit = valueUnit(spec, leaf.params);
    const shownAsUnit =
      unit?.kind === 'currency' && unit.code ? singleValueParamName(spec, leaf.params) : null;
    const date = spec.dateFilter ? dateText(leaf, ctx) : '';
    text =
      join(
        `${spec.label}:`,
        operatorText(leaf.operator, ctx),
        // One template so each language orders the amount and a Latin coin code itself.
        ctx.t(`${K}.amount`, {
          value: formatValue(spec, leaf, ctx),
          unit: unitText(spec, leaf, ctx),
        }).trim()
      ) +
      filterText(spec, leaf, shownAsUnit, ctx) +
      (date ? ` ${date}` : '');
  } else {
    text =
      join(spec.label, operatorText(leaf.operator, ctx), formatValue(spec, leaf, ctx)) +
      filterText(spec, leaf, null, ctx);
  }

  return leaf.negated ? ctx.t(`${K}.not`, { text }) : text;
}

/** The whole tree in one line; nested groups in parentheses. */
export function summarizeRule(
  node: RuleNodeModel,
  catalog: RuleCatalog,
  ctx: RuleSummaryContext,
  nested = false
): string {
  if (node.kind === 'leaf') return summarizeLeaf(node, catalog, ctx);

  const parts = node.children.map((child) => summarizeRule(child, catalog, ctx, true));
  let text = parts.join(` ${ctx.t(`${K}.${node.op}`)} `);
  if (nested && node.children.length > 1) text = `(${text})`;
  return node.negated ? ctx.t(`${K}.not`, { text: nested ? text : `(${text})` }) : text;
}
