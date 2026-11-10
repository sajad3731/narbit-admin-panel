import type { FC } from 'react';
import type { RuleMarketDTO, RuleParamValue } from '@/domains/announcements/api/types';
import type {
  RuleParams,
  RuleOption,
  RuleParamSpec,
} from '@/domains/announcements/utils/rule-catalog';
import type {
  CampaignInfo,
  CampaignLookup,
} from '@/domains/announcements/hooks/useAnnouncementCampaigns';

import { isEqual } from 'es-toolkit';
import { useState, useEffect } from 'react';
import { X, Plus } from 'lucide-react';

import {
  Box,
  Chip,
  Stack,
  Button,
  MenuItem,
  TextField,
  IconButton,
  Typography,
  ToggleButton,
  Autocomplete,
  FormHelperText,
  ToggleButtonGroup,
} from '@mui/material';

import { useTranslate } from '@/locales';
import { toJalali } from '@/utils/date';
import {
  isEmptyParam,
  CREATED_TO_PARAM,
  CREATED_FROM_PARAM,
  CREATED_WITHIN_DAYS_PARAM,
} from '@/domains/announcements/utils/rule-catalog';

import { ScalarInput, codedOption } from './rule-value-input';

// ----------------------------------------------------------------------
// One renderer per catalog param TYPE — never per field. What a param means,
// which values it takes, whether it is required, its default and its
// suggestion all come from the catalog entry passed in. An empty optional
// param is "any" and says so in its placeholder.

export type ParamInputProps = {
  param: RuleParamSpec;
  value: RuleParamValue | null | undefined;
  onChange: (value: RuleParamValue | null) => void;
  /** Required by the catalog or by the selected metric. */
  required: boolean;
  error?: boolean;
  /** For the campaign picker: running campaigns + saved ones loaded by uuid. */
  campaigns?: CampaignLookup;
};

export const useParamText = () => {
  const { t } = useTranslate('common');
  return {
    t,
    label: (name: string) => t(`announcement.rule-param.${name}`, { defaultValue: name }),
    any: (name: string) =>
      t(`announcement.rule-any.${name}`, { defaultValue: t('announcement.rule-any.default') }),
  };
};

const optionLabel = (options: RuleOption[], value: unknown) =>
  options.find((o) => o.value === String(value))?.label ?? String(value);

/**
 * "Any …" while empty and optional; the server default while empty and that
 * default exists; nothing to say when the admin picked something.
 */
const usePlaceholder = (param: RuleParamSpec, required: boolean) => {
  const { t, any } = useParamText();
  if (param.defaultValue !== null) {
    const shown = Array.isArray(param.defaultValue)
      ? param.defaultValue.map((v) => optionLabel(param.options, v)).join('، ')
      : optionLabel(param.options, param.defaultValue);
    return t('announcement.rule.default-placeholder', { value: shown });
  }
  return required ? '' : any(param.name);
};

// ----------------------------------------------------------------------
// ENUM, single choice. Few options → a toggle (e.g. membership), else a select.

const TOGGLE_MAX_OPTIONS = 3;

export const EnumSingleInput: FC<ParamInputProps> = ({
  param,
  value,
  onChange,
  required,
  error,
}) => {
  const { label, t } = useParamText();
  const placeholder = usePlaceholder(param, required);
  const current = typeof value === 'string' ? value : '';

  if (param.options.length <= TOGGLE_MAX_OPTIONS && param.defaultValue !== null) {
    // The default is what the server applies to "empty", so it shows as chosen.
    const shown = current || String(param.defaultValue);
    return (
      <Stack spacing={0.5}>
        <Typography variant="caption" sx={{ color: error ? 'error.main' : 'text.secondary' }}>
          {label(param.name)}
          {required && ' *'}
        </Typography>
        <ToggleButtonGroup size="small" exclusive value={shown} aria-label={label(param.name)}>
          {param.options.map((o) => (
            // Each button sets its own value, so clicking the default makes it explicit.
            <ToggleButton key={o.value} value={o.value} onClick={() => onChange(o.value)}>
              {o.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Stack>
    );
  }

  return (
    <TextField
      select
      size="small"
      fullWidth
      label={label(param.name)}
      required={required}
      error={error}
      value={current}
      onChange={(event) => onChange(event.target.value || null)}
      slotProps={{
        inputLabel: { shrink: true },
        select: {
          displayEmpty: true,
          renderValue: (v) =>
            v ? (
              optionLabel(param.options, v)
            ) : (
              <Box component="span" sx={{ color: 'text.disabled' }}>
                {placeholder}
              </Box>
            ),
        },
      }}
    >
      {!required && (
        <MenuItem value="">
          <em>{placeholder || t('announcement.rule-any.default')}</em>
        </MenuItem>
      )}
      {param.options.map((o) => (
        <MenuItem key={o.value} value={o.value}>
          {o.label}
        </MenuItem>
      ))}
    </TextField>
  );
};

// ----------------------------------------------------------------------
// ENUM, multi choice — statuses, types, currencies. Searchable; a suggestion
// is marked as such and can be cleared to mean "any".

export const EnumMultiInput: FC<ParamInputProps> = ({
  param,
  value,
  onChange,
  required,
  error,
}) => {
  const { label, t } = useParamText();
  const placeholder = usePlaceholder(param, required);
  const list = Array.isArray(value) ? (value as string[]) : [];
  const isSuggestion = param.suggested !== null && isEqual(list, param.suggested);

  return (
    <Stack spacing={0.25}>
      <Autocomplete
        multiple
        size="small"
        fullWidth
        disableCloseOnSelect
        options={param.options.map((o) => o.value)}
        value={list}
        getOptionLabel={(v) => optionLabel(param.options, v)}
        renderOption={codedOption(param.options)}
        onChange={(_, next) => onChange(next)}
        renderValue={(selected, getItemProps) =>
          selected.map((v, index) => {
            const { key, ...itemProps } = getItemProps({ index }) as any;
            return (
              <Chip
                key={key}
                size="small"
                variant={isSuggestion ? 'outlined' : 'filled'}
                label={optionLabel(param.options, v)}
                {...itemProps}
              />
            );
          })
        }
        renderInput={(params) => (
          <TextField
            {...params}
            label={label(param.name)}
            required={required}
            error={error}
            placeholder={list.length ? '' : placeholder}
            slotProps={{ ...params.slotProps, inputLabel: { shrink: true } }}
          />
        )}
      />
      {isSuggestion && (
        <FormHelperText sx={{ mx: 0 }}>{t('announcement.rule.suggested-help')}</FormHelperText>
      )}
    </Stack>
  );
};

// ----------------------------------------------------------------------
// MARKET — a list of base/quote pairs, both picked from the catalog's options.

export const MarketInput: FC<ParamInputProps> = ({ param, value, onChange, required, error }) => {
  const { label, t } = useParamText();
  const placeholder = usePlaceholder(param, required);
  const rows = Array.isArray(value) ? (value as RuleMarketDTO[]) : [];

  const setRow = (index: number, patch: Partial<RuleMarketDTO>) =>
    onChange(rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));

  const currency = (current: string, aria: string, onPick: (code: string) => void) => (
    <Autocomplete
      size="small"
      sx={{ flex: 1, minWidth: 120 }}
      options={param.options.map((o) => o.value)}
      value={current || null}
      getOptionLabel={(v) => optionLabel(param.options, v)}
      renderOption={codedOption(param.options)}
      onChange={(_, next) => onPick(next ?? '')}
      renderInput={(params) => <TextField {...params} label={aria} error={error && !current} />}
    />
  );

  return (
    <Stack spacing={1}>
      <Typography variant="caption" sx={{ color: error ? 'error.main' : 'text.secondary' }}>
        {label(param.name)}
        {required && ' *'}
        {!rows.length && placeholder && ` — ${placeholder}`}
      </Typography>
      {rows.map((row, index) => (
        <Stack key={index} direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          {currency(row.base_currency_type, t('announcement.rule.market-base'), (code) =>
            setRow(index, { base_currency_type: code })
          )}
          <Typography sx={{ color: 'text.disabled' }}>/</Typography>
          {currency(row.quote_currency_type, t('announcement.rule.market-quote'), (code) =>
            setRow(index, { quote_currency_type: code })
          )}
          <IconButton
            size="small"
            aria-label={t('announcement.rule.remove')}
            onClick={() => onChange(rows.filter((_, i) => i !== index))}
          >
            <X size={16} />
          </IconButton>
        </Stack>
      ))}
      <Button
        size="small"
        startIcon={<Plus size={16} />}
        sx={{ alignSelf: 'flex-start' }}
        onClick={() => onChange([...rows, { base_currency_type: '', quote_currency_type: '' }])}
      >
        {t('announcement.rule.add-market')}
      </Button>
    </Stack>
  );
};

// ----------------------------------------------------------------------
// UUID — the campaign picker (AN-16). A saved campaign that is no longer
// running is still named, loaded by uuid, and tagged "ended".

const fDay = (iso: string) => toJalali(iso, 'YYYY/MM/DD');

export const CampaignInput: FC<ParamInputProps> = ({
  param,
  value,
  onChange,
  required,
  error,
  campaigns,
}) => {
  const { label, t } = useParamText();
  const placeholder = usePlaceholder(param, required);
  const uuid = typeof value === 'string' ? value : '';
  const selected: CampaignInfo | null = uuid
    ? (campaigns?.byUuid.get(uuid) ?? {
        campaign_uuid: uuid,
        name: campaigns?.loading.has(uuid) ? t('announcement.rule.campaign-loading') : uuid,
        campaign_type: '',
        started_at: '',
        ended_at: '',
        ended: !campaigns?.loading.has(uuid),
      })
    : null;
  const options: CampaignInfo[] = (campaigns?.options ?? []).map((o) => ({ ...o, ended: false }));
  if (selected && !options.some((o) => o.campaign_uuid === selected.campaign_uuid)) {
    options.unshift(selected);
  }

  const dates = (c: CampaignInfo) =>
    c.started_at && c.ended_at ? `${fDay(c.started_at)} – ${fDay(c.ended_at)}` : '';

  return (
    <Autocomplete
      size="small"
      fullWidth
      loading={campaigns?.optionsLoading}
      options={options}
      value={selected}
      getOptionLabel={(c) => c.name}
      isOptionEqualToValue={(a, b) => a.campaign_uuid === b.campaign_uuid}
      onChange={(_, next) => onChange(next?.campaign_uuid ?? null)}
      noOptionsText={t('announcement.rule.no-campaigns')}
      renderOption={({ key, ...props }, c) => (
        <li key={key} {...props}>
          <Stack sx={{ minWidth: 0 }}>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <Typography variant="body2" noWrap>
                {c.name}
              </Typography>
              {c.ended && <EndedTag />}
            </Stack>
            <Typography variant="caption" className="ss02" sx={{ color: 'text.secondary' }}>
              {dates(c)}
            </Typography>
          </Stack>
        </li>
      )}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label(param.name)}
          required={required}
          error={error}
          placeholder={placeholder}
          helperText={selected ? dates(selected) : undefined}
          slotProps={{
            ...params.slotProps,
            inputLabel: { shrink: true },
            input: {
              ...params.slotProps.input,
              startAdornment: selected?.ended ? (
                <EndedTag />
              ) : (
                params.slotProps.input.startAdornment
              ),
            },
          }}
        />
      )}
    />
  );
};

const EndedTag: FC = () => {
  const { t } = useTranslate('common');
  return (
    <Chip
      size="small"
      color="default"
      variant="soft"
      label={t('announcement.rule.campaign-ended')}
    />
  );
};

// ----------------------------------------------------------------------
// INTEGER / DECIMAL / DATETIME / BOOLEAN — the scalar inputs, with the
// placeholder rules above.

const ScalarParamInput: FC<ParamInputProps> = ({ param, value, onChange, required, error }) => {
  const { label } = useParamText();
  const placeholder = usePlaceholder(param, required);
  return (
    <ScalarInput
      kind={param.kind}
      options={param.options}
      value={value ?? ''}
      label={label(param.name)}
      required={required}
      placeholder={placeholder}
      error={error}
      min={param.min}
      max={param.max}
      onChange={(next) => onChange(next === '' ? null : next)}
    />
  );
};

/** Picks the renderer for the param's catalog type. */
export const ParamInput: FC<ParamInputProps> = (props) => {
  const { param } = props;
  if (param.kind === 'market') return <MarketInput {...props} />;
  if (param.kind === 'uuid') return <CampaignInput {...props} />;
  if (param.kind === 'enum') {
    return param.multi ? <EnumMultiInput {...props} /> : <EnumSingleInput {...props} />;
  }
  return <ScalarParamInput {...props} />;
};

// ----------------------------------------------------------------------
// Date filter — None | Last N days | Between dates. The two forms never
// coexist: picking one clears the other.

export type DateFilterMode = 'none' | 'days' | 'range';

const modeOf = (params: RuleParams): DateFilterMode | null => {
  if (!isEmptyParam(params[CREATED_WITHIN_DAYS_PARAM])) return 'days';
  if (!isEmptyParam(params[CREATED_FROM_PARAM]) || !isEmptyParam(params[CREATED_TO_PARAM])) {
    return 'range';
  }
  return null;
};

type DateFilterProps = {
  params: RuleParams;
  /** The catalog's date params, for their types and limits. */
  specs: RuleParamSpec[];
  onChange: (patch: RuleParams) => void;
  error?: boolean;
};

export const DateFilterInput: FC<DateFilterProps> = ({ params, specs, onChange, error }) => {
  const { t, label } = useParamText();
  const stored = modeOf(params);
  const [mode, setMode] = useState<DateFilterMode>(stored ?? 'none');

  // A value set from outside (a loaded rule) decides the mode.
  useEffect(() => {
    if (stored) setMode(stored);
  }, [stored]);

  const spec = (name: string) => specs.find((s) => s.name === name);
  const days = spec(CREATED_WITHIN_DAYS_PARAM);
  const from = spec(CREATED_FROM_PARAM);
  const to = spec(CREATED_TO_PARAM);

  const switchTo = (next: DateFilterMode) => {
    setMode(next);
    onChange({
      ...(next !== 'days' ? { [CREATED_WITHIN_DAYS_PARAM]: '' } : {}),
      ...(next !== 'range' ? { [CREATED_FROM_PARAM]: '', [CREATED_TO_PARAM]: '' } : {}),
    });
  };

  return (
    <Stack spacing={1}>
      <Typography variant="caption" sx={{ color: error ? 'error.main' : 'text.secondary' }}>
        {t('announcement.rule.date-filter')}
      </Typography>
      <ToggleButtonGroup
        size="small"
        exclusive
        value={mode}
        onChange={(_, next: DateFilterMode | null) => next && switchTo(next)}
        aria-label={t('announcement.rule.date-filter')}
      >
        <ToggleButton value="none">{t('announcement.rule.date-none')}</ToggleButton>
        {days && <ToggleButton value="days">{t('announcement.rule.date-days')}</ToggleButton>}
        {from && to && (
          <ToggleButton value="range">{t('announcement.rule.date-range')}</ToggleButton>
        )}
      </ToggleButtonGroup>

      {mode === 'days' && days && (
        <Box sx={{ maxWidth: 220 }}>
          <ScalarInput
            kind={days.kind}
            options={[]}
            value={params[CREATED_WITHIN_DAYS_PARAM] ?? ''}
            label={label(CREATED_WITHIN_DAYS_PARAM)}
            unit={t('announcement.rule.days')}
            min={days.min}
            max={days.max}
            error={error}
            onChange={(next) => onChange({ [CREATED_WITHIN_DAYS_PARAM]: next })}
          />
          {(days.min !== null || days.max !== null) && (
            <FormHelperText className="ss02" sx={{ mx: 0 }}>
              {t('announcement.rule.days-range', { min: days.min ?? 1, max: days.max ?? '∞' })}
            </FormHelperText>
          )}
        </Box>
      )}
      {mode === 'range' && from && to && (
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
          <ScalarInput
            kind={from.kind}
            options={[]}
            value={params[CREATED_FROM_PARAM] ?? ''}
            label={label(CREATED_FROM_PARAM)}
            error={error}
            onChange={(next) => onChange({ [CREATED_FROM_PARAM]: next })}
          />
          <ScalarInput
            kind={to.kind}
            options={[]}
            value={params[CREATED_TO_PARAM] ?? ''}
            label={label(CREATED_TO_PARAM)}
            error={error}
            onChange={(next) => onChange({ [CREATED_TO_PARAM]: next })}
          />
        </Stack>
      )}
      {mode === 'range' && (
        <FormHelperText sx={{ mx: 0 }}>{t('announcement.tehran-time')}</FormHelperText>
      )}
    </Stack>
  );
};
