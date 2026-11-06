import type {
  RuleCatalogDTO,
  RuleMarketDTO,
  RuleParamValue,
  RuleCatalogItemDTO,
  RuleCatalogParamDTO,
} from '../api/types';

// ----------------------------------------------------------------------
// The rule builder is built from `GET /announcements/rule-catalog` only (AN-13).
// This is the single place that reads the raw response and turns it into one
// shape; the components never see a field id, metric or status they did not
// get from here.

export type RuleValueKind =
  'enum' | 'datetime' | 'bool' | 'decimal' | 'integer' | 'uuid' | 'market' | 'string';

export interface RuleOption {
  value: string;
  label: string;
}

export interface RuleParamSpec {
  name: string;
  kind: RuleValueKind;
  options: RuleOption[];
  required: boolean;
  /** A list param: the value is an array. */
  multi: boolean;
  /** Applied by the server when the param is empty — shown as the placeholder. */
  defaultValue: RuleParamValue | null;
  /** Preselected on a new condition only; the server never applies it. */
  suggested: RuleParamValue | null;
  /** Accepted only with these metrics; null = any metric of the field. */
  metrics: string[] | null;
  /** Accepted only while another param has this value. */
  onlyWhen: { param: string; value: string } | null;
  min: number | null;
  max: number | null;
}

export interface RuleFieldSpec {
  field: string;
  label: string;
  operators: string[];
  kind: RuleValueKind;
  options: RuleOption[];
  params: RuleParamSpec[];
  /** Metric → the list param that must hold exactly one value with it. */
  singleValueParams: Record<string, string>;
  /** `created_from`/`created_to` or `created_within_days`, never both. */
  dateFilter: boolean;
}

export type RuleCatalog = Map<string, RuleFieldSpec>;

// ----------------------------------------------------------------------
// Param names the spec fixes for every activity field (§3.3). Their values,
// options and defaults still come from the catalog.

export const METRIC_PARAM = 'metric';
export const CREATED_FROM_PARAM = 'created_from';
export const CREATED_TO_PARAM = 'created_to';
export const CREATED_WITHIN_DAYS_PARAM = 'created_within_days';

const DATE_FILTER_PARAMS = new Set([
  CREATED_FROM_PARAM,
  CREATED_TO_PARAM,
  CREATED_WITHIN_DAYS_PARAM,
]);

export const isDateFilterParam = (name: string) => DATE_FILTER_PARAMS.has(name);

// ----------------------------------------------------------------------

/** How many values an operator takes. `IN` → a list, `BETWEEN` → `[from, to]`. */
export type OperatorArity = 'one' | 'many' | 'range';

export const operatorArity = (operator: string): OperatorArity => {
  if (operator === 'IN') return 'many';
  if (operator === 'BETWEEN') return 'range';
  return 'one';
};

// ----------------------------------------------------------------------

const KINDS: Record<string, RuleValueKind> = {
  ENUM: 'enum',
  DATETIME: 'datetime',
  BOOLEAN: 'bool',
  DECIMAL: 'decimal',
  INTEGER: 'integer',
  UUID: 'uuid',
  MARKET: 'market',
};

const toKind = (raw: unknown): RuleValueKind => KINDS[String(raw ?? '').toUpperCase()] ?? 'string';

const toOptions = (raw: unknown): RuleOption[] =>
  Array.isArray(raw)
    ? raw
        .filter((o): o is { value: unknown; label?: unknown } => !!o && typeof o === 'object')
        .map((o) => ({ value: String(o.value), label: String(o.label ?? o.value) }))
    : [];

/** An empty param counts as absent — the same rule the server applies. */
export const isEmptyParam = (value: unknown) =>
  value === undefined ||
  value === null ||
  (typeof value === 'string' && value.trim() === '') ||
  (Array.isArray(value) && value.length === 0);

const toParamValue = (raw: unknown): RuleParamValue | null =>
  isEmptyParam(raw) ? null : (raw as RuleParamValue);

const normalizeParam = (p: RuleCatalogParamDTO): RuleParamSpec => ({
  name: p.name,
  kind: toKind(p.value_type),
  options: toOptions(p.enum_options),
  required: Boolean(p.required),
  multi: Boolean(p.multi),
  defaultValue: toParamValue(p.default),
  suggested: toParamValue(p.suggested),
  metrics: p.metrics ?? null,
  onlyWhen: p.only_when ?? null,
  min: p.min_value ?? null,
  max: p.max_value ?? null,
});

export const normalizeRuleField = (item: RuleCatalogItemDTO): RuleFieldSpec => ({
  field: item.field,
  label: item.label || item.field,
  operators: toOptions(item.operators).map((o) => o.value),
  kind: toKind(item.value_type),
  options: toOptions(item.enum_options),
  params: (item.params ?? []).map(normalizeParam),
  singleValueParams: item.single_value_params ?? {},
  dateFilter: Boolean(item.date_filter),
});

export const normalizeRuleCatalog = (dto: RuleCatalogDTO | RuleCatalogItemDTO[]): RuleCatalog => {
  const items = Array.isArray(dto) ? dto : (dto?.items ?? []);
  return new Map(items.map((item) => [item.field, normalizeRuleField(item)]));
};

// ----------------------------------------------------------------------
// Param rules — what the catalog says about one leaf's params, read the same
// way the backend reads them (empty = absent, then `default`).

export type RuleParams = Record<string, RuleParamValue | null | undefined>;

export const metricParamOf = (spec: RuleFieldSpec) =>
  spec.params.find((p) => p.name === METRIC_PARAM) ?? null;

/** The metric the server will use: the chosen one, else the catalog default. */
export const effectiveMetric = (spec: RuleFieldSpec, params: RuleParams): string | null => {
  const param = metricParamOf(spec);
  if (!param) return null;
  const chosen = params[METRIC_PARAM];
  return isEmptyParam(chosen) ? ((param.defaultValue as string | null) ?? null) : String(chosen);
};

/** A param's value as the server sees it: the chosen one, else its default. */
export const effectiveParam = (spec: RuleFieldSpec, params: RuleParams, name: string) => {
  const value = params[name];
  if (!isEmptyParam(value)) return value;
  return spec.params.find((p) => p.name === name)?.defaultValue ?? null;
};

/** Is the param accepted with the current metric and the params it depends on? */
export const paramApplies = (spec: RuleFieldSpec, param: RuleParamSpec, params: RuleParams) => {
  if (param.metrics) {
    const metric = effectiveMetric(spec, params);
    if (!metric || !param.metrics.includes(metric)) return false;
  }
  if (param.onlyWhen) {
    const other = effectiveParam(spec, params, param.onlyWhen.param);
    if (String(other ?? '') !== param.onlyWhen.value) return false;
  }
  return true;
};

/** Required by the catalog, or — for a list param — by the selected metric. */
export const paramRequired = (spec: RuleFieldSpec, param: RuleParamSpec, params: RuleParams) =>
  param.required || singleValueParamName(spec, params) === param.name;

/** The list param the selected metric needs exactly one value in, if any. */
export const singleValueParamName = (spec: RuleFieldSpec, params: RuleParams) => {
  const metric = effectiveMetric(spec, params);
  return (metric && spec.singleValueParams[metric]) || null;
};

/** Params shown as filters: everything but the metric and the date filter. */
export const filterParams = (spec: RuleFieldSpec) =>
  spec.params.filter(
    (p) => p.name !== METRIC_PARAM && !(spec.dateFilter && isDateFilterParam(p.name))
  );

/**
 * Drop what the current params no longer allow: a param outside its metrics or
 * `only_when`, and a list holding more than one value where the metric needs
 * exactly one. Returns the names it cleared so the UI can say so.
 */
export function clearInvalidParams(spec: RuleFieldSpec, params: RuleParams) {
  const single = singleValueParamName(spec, params);
  const next: RuleParams = { ...params };
  const cleared: string[] = [];

  for (const param of spec.params) {
    const value = next[param.name];
    if (isEmptyParam(value)) continue;
    const tooMany = param.name === single && Array.isArray(value) && value.length > 1;
    if (!paramApplies(spec, param, next) || tooMany) {
      next[param.name] = param.multi ? [] : '';
      cleared.push(param.name);
    }
  }
  return { params: next, cleared };
}

// ----------------------------------------------------------------------
// Units shown next to an activity value and in the summary.

export type ValueUnit =
  { kind: 'times' } | { kind: 'toman' } | { kind: 'currency'; code: string | null };

/**
 * COUNT → "times"; TOTAL_VALUE_TOMAN → toman; a metric that needs exactly one
 * coin or market (TOTAL_AMOUNT on crypto, TOTAL_BASE_AMOUNT) → that coin / the
 * market's base; TOTAL_AMOUNT without one (fiat) → toman.
 */
export function valueUnit(spec: RuleFieldSpec, params: RuleParams): ValueUnit | null {
  const metric = effectiveMetric(spec, params);
  if (!metric) return null;
  if (metric === 'COUNT') return { kind: 'times' };

  const single = spec.singleValueParams[metric];
  if (single) {
    const value = params[single];
    const first = Array.isArray(value) && value.length === 1 ? value[0] : null;
    if (first && typeof first === 'object') {
      return { kind: 'currency', code: (first as RuleMarketDTO).base_currency_type || null };
    }
    return { kind: 'currency', code: typeof first === 'string' ? first : null };
  }
  return { kind: 'toman' };
}

/** COUNT compares a whole number (sent as an integer); every sum a decimal string. */
export const isCountMetric = (spec: RuleFieldSpec, params: RuleParams) =>
  effectiveMetric(spec, params) === 'COUNT';
