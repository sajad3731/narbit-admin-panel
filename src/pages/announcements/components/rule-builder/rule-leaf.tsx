import type { FC } from 'react';
import type { NodeProps } from './node-controls';
import type { RuleParamValue } from '@/domains/announcements/api/types';
import type { RuleParams, RuleFieldSpec } from '@/domains/announcements/utils/rule-catalog';
import type { RuleLeafModel } from '@/domains/announcements/utils/rule-tree';

import { useState, useEffect } from 'react';
import { Info, ChevronDown } from 'lucide-react';

import {
  Box,
  Grid,
  Paper,
  Stack,
  Button,
  Collapse,
  MenuItem,
  TextField,
  Typography,
  FormHelperText,
} from '@mui/material';

import { useTranslate } from '@/locales';
import { summarizeLeaf } from '@/domains/announcements/utils/rule-summary';
import {
  valueUnit,
  filterParams,
  isEmptyParam,
  paramApplies,
  METRIC_PARAM,
  operatorArity,
  metricParamOf,
  paramRequired,
  isCountMetric,
  isDateFilterParam,
} from '@/domains/announcements/utils/rule-catalog';
import {
  withField,
  withParams,
  withOperator,
  updateRuleNode,
} from '@/domains/announcements/utils/rule-tree';

import { RuleValueInput } from './rule-value-input';
import { useRuleBuilder } from './rule-builder-context';
import { NodeMessage, NodeControls } from './node-controls';
import { ParamInput, useParamText, DateFilterInput } from './param-inputs';

// ----------------------------------------------------------------------
// One condition: [field] [metric] [operator] [value + unit], then the
// collapsible filters, then the readable summary. Everything below the field
// is laid out from that field's catalog entry.

/** Params that belong in the main row rather than under "filters". */
const isPrimary = (name: string, kind: string) => name === METRIC_PARAM || kind === 'uuid';

export const RuleLeaf: FC<NodeProps & { node: RuleLeafModel }> = (props) => {
  const { node } = props;
  const { t } = useTranslate('common');
  const text = useParamText();
  const { catalog, commit, messages, summary } = useRuleBuilder();
  const spec = catalog.get(node.field);
  const hasError = messages.has(node.id);

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [cleared, setCleared] = useState<string[]>([]);

  const update = (patch: (leaf: RuleLeafModel) => RuleLeafModel) =>
    commit((tree) => updateRuleNode(tree, node.id, (n) => (n.kind === 'leaf' ? patch(n) : n)));

  const setParams = (patch: RuleParams) => {
    if (!spec) return;
    let dropped: string[] = [];
    update((leaf) => {
      const result = withParams(leaf, spec, patch);
      dropped = result.cleared;
      return result.leaf;
    });
    setCleared(dropped);
  };
  const setParam = (name: string, value: RuleParamValue | null) =>
    setParams({ [name]: value ?? '' });

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 1.5,
        borderColor: hasError ? 'error.main' : undefined,
        borderStyle: node.negated ? 'dashed' : 'solid',
      }}
    >
      <Stack
        direction={{ xs: 'column', lg: 'row' }}
        spacing={1.5}
        sx={{ alignItems: { lg: 'flex-start' } }}
      >
        <Grid container spacing={1.5} sx={{ flex: 1 }}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <TextField
              select
              size="small"
              fullWidth
              label={t('announcement.rule.field')}
              value={node.field}
              error={hasError && !node.field}
              onChange={(event) => {
                const next = catalog.get(event.target.value);
                if (next) {
                  update((leaf) => withField(leaf, next));
                  setCleared([]);
                }
              }}
            >
              {[...catalog.values()].map((f) => (
                <MenuItem key={f.field} value={f.field}>
                  {f.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          {spec && <PrimaryParams spec={spec} node={node} onChange={setParam} />}

          <Grid size={{ xs: 12, sm: 6, md: 2 }}>
            <TextField
              select
              size="small"
              fullWidth
              label={t('announcement.rule.operator')}
              value={spec?.operators.includes(node.operator) ? node.operator : ''}
              disabled={!spec}
              onChange={(event) => update((leaf) => withOperator(leaf, event.target.value, spec))}
            >
              {(spec?.operators ?? []).map((op) => (
                <MenuItem key={op} value={op}>
                  {t(`announcement.operator.${op}`, { defaultValue: op })}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 'grow' }}>
            {spec && (
              <RuleValueInput
                kind={
                  metricParamOf(spec) && isCountMetric(spec, node.params) ? 'integer' : spec.kind
                }
                options={spec.options}
                arity={operatorArity(node.operator)}
                value={node.value}
                error={hasError}
                unit={<UnitText spec={spec} params={node.params} />}
                boolLabels={{
                  true: t(`announcement.rule-bool.${spec.field}.true`, { defaultValue: t('yes') }),
                  false: t(`announcement.rule-bool.${spec.field}.false`, { defaultValue: t('no') }),
                }}
                onChange={(value) => update((leaf) => ({ ...leaf, value }))}
              />
            )}
          </Grid>
        </Grid>
        <NodeControls {...props} />
      </Stack>

      {spec && (
        <Filters
          spec={spec}
          node={node}
          open={filtersOpen}
          onOpenChange={setFiltersOpen}
          hasError={hasError}
          onParam={setParam}
          onParams={setParams}
        />
      )}

      {cleared.length > 0 && (
        <FormHelperText sx={{ mx: 0, display: 'flex', gap: 0.5, alignItems: 'center' }}>
          <Info size={14} />
          {t('announcement.rule.cleared-filters', {
            names: cleared.map((name) => text.label(name)).join('، '),
          })}
        </FormHelperText>
      )}

      {spec && node.operator && (
        <Typography
          variant="body2"
          className="ss02"
          data-testid="rule-leaf-summary"
          sx={{ mt: 1, color: 'text.secondary' }}
        >
          {summarizeLeaf(node, catalog, summary)}
        </Typography>
      )}
      <NodeMessage id={node.id} />
    </Paper>
  );
};

// ----------------------------------------------------------------------

const UnitText: FC<{ spec: RuleFieldSpec; params: RuleParams }> = ({ spec, params }) => {
  const { t } = useTranslate('common');
  const unit = valueUnit(spec, params);
  if (!unit) return null;
  if (unit.kind === 'currency') {
    return (
      <Box component="span" sx={{ color: unit.code ? 'text.primary' : 'text.disabled' }}>
        {unit.code ?? t('announcement.rule.unit-pick-coin')}
      </Box>
    );
  }
  return <>{t(`announcement.rule-summary.unit.${unit.kind}`)}</>;
};

/** The metric select and the campaign picker sit in the main row. */
const PrimaryParams: FC<{
  spec: RuleFieldSpec;
  node: RuleLeafModel;
  onChange: (name: string, value: RuleParamValue | null) => void;
}> = ({ spec, node, onChange }) => {
  const { t } = useTranslate('common');
  const { messages, campaigns } = useRuleBuilder();
  const hasError = messages.has(node.id);
  const metric = metricParamOf(spec);

  return (
    <>
      {metric && (
        <Grid size={{ xs: 12, sm: 6, md: 2 }}>
          <TextField
            select
            size="small"
            fullWidth
            label={t('announcement.rule-param.metric')}
            value={typeof node.params[METRIC_PARAM] === 'string' ? node.params[METRIC_PARAM] : ''}
            onChange={(event) => onChange(METRIC_PARAM, event.target.value || null)}
            slotProps={{
              inputLabel: { shrink: true },
              select: {
                displayEmpty: true,
                renderValue: (v) =>
                  metric.options.find((o) => o.value === v)?.label ?? (
                    <Box component="span" sx={{ color: 'text.disabled' }}>
                      {t('announcement.rule.default-placeholder', {
                        value:
                          metric.options.find((o) => o.value === metric.defaultValue)?.label ??
                          String(metric.defaultValue ?? ''),
                      })}
                    </Box>
                  ),
              },
            }}
          >
            {metric.options.map((o) => (
              <MenuItem key={o.value} value={o.value}>
                {o.label}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
      )}
      {spec.params
        .filter((p) => p.kind === 'uuid' && paramApplies(spec, p, node.params))
        .map((param) => (
          <Grid key={param.name} size={{ xs: 12, md: 4 }}>
            <ParamInput
              param={param}
              value={node.params[param.name]}
              required={paramRequired(spec, param, node.params)}
              error={
                hasError &&
                paramRequired(spec, param, node.params) &&
                isEmptyParam(node.params[param.name])
              }
              campaigns={campaigns}
              onChange={(value) => onChange(param.name, value)}
            />
          </Grid>
        ))}
    </>
  );
};

const Filters: FC<{
  spec: RuleFieldSpec;
  node: RuleLeafModel;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  hasError: boolean;
  onParam: (name: string, value: RuleParamValue | null) => void;
  onParams: (patch: RuleParams) => void;
}> = ({ spec, node, open, onOpenChange, hasError, onParam, onParams }) => {
  const { t } = useTranslate('common');
  const { campaigns } = useRuleBuilder();

  const params = filterParams(spec).filter(
    (p) => !isPrimary(p.name, p.kind) && paramApplies(spec, p, node.params)
  );
  const dateSpecs = spec.dateFilter ? spec.params.filter((p) => isDateFilterParam(p.name)) : [];

  // A required filter left empty (or any error) opens the section, and it
  // stays open once filled so it does not fold away under the admin's cursor.
  const needsAttention =
    hasError ||
    params.some((p) => paramRequired(spec, p, node.params) && isEmptyParam(node.params[p.name]));
  useEffect(() => {
    if (needsAttention) onOpenChange(true);
  }, [needsAttention, onOpenChange]);

  if (!params.length && !dateSpecs.length) return null;

  const active =
    params.filter((p) => !isEmptyParam(node.params[p.name])).length +
    (dateSpecs.some((p) => !isEmptyParam(node.params[p.name])) ? 1 : 0);
  const shown = open || needsAttention;

  return (
    <Box sx={{ mt: 1 }}>
      <Button
        size="small"
        color="inherit"
        onClick={() => onOpenChange(!shown)}
        aria-expanded={shown}
        endIcon={
          <ChevronDown
            size={16}
            style={{ transform: shown ? 'rotate(180deg)' : undefined, transition: 'transform .2s' }}
          />
        }
      >
        {t('announcement.rule.filters', { count: active })}
      </Button>
      <Collapse in={shown} unmountOnExit>
        <Grid container spacing={1.5} sx={{ pt: 1 }}>
          {params.map((param) => {
            const required = paramRequired(spec, param, node.params);
            return (
              <Grid key={param.name} size={{ xs: 12, md: param.kind === 'market' ? 12 : 6 }}>
                <ParamInput
                  param={param}
                  value={node.params[param.name]}
                  required={required}
                  error={hasError && required && isEmptyParam(node.params[param.name])}
                  campaigns={campaigns}
                  onChange={(value) => onParam(param.name, value)}
                />
              </Grid>
            );
          })}
          {dateSpecs.length > 0 && (
            <Grid size={12}>
              <DateFilterInput
                params={node.params}
                specs={dateSpecs}
                error={hasError}
                onChange={onParams}
              />
            </Grid>
          )}
        </Grid>
      </Collapse>
    </Box>
  );
};
