import type { FC, Key, ReactNode, HTMLAttributes } from 'react';
import type { RuleDraftValue } from '@/domains/announcements/utils/rule-tree';
import type { RuleOption, RuleValueKind } from '@/domains/announcements/utils/rule-catalog';

import {
  Box,
  Chip,
  Stack,
  MenuItem,
  TextField,
  Typography,
  Autocomplete,
  InputAdornment,
} from '@mui/material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';

import { useTranslate } from '@/locales';
import { toEnglishDigits } from '@/utils/number/digits';
import { fromTehranIso, toTehranIso } from '@/domains/announcements/utils/tehran-time';

// ----------------------------------------------------------------------
// One input per catalog value kind. Values leave here in API form (Tehran ISO
// string for datetimes, string for decimals and enums, number for integers,
// boolean for bools).

type ScalarProps = {
  kind: RuleValueKind;
  options: RuleOption[];
  value: unknown;
  onChange: (value: string | number | boolean) => void;
  label: string;
  error?: boolean;
  required?: boolean;
  placeholder?: string;
  /** Unit shown at the end of a number input ("times", "toman", a coin). */
  unit?: ReactNode;
  /** Wording for a boolean's two choices, when the field has its own. */
  boolLabels?: { true: string; false: string };
  min?: number | null;
  max?: number | null;
};

const DATE_TIME_FORMAT = 'yyyy/MM/dd HH:mm';

/**
 * An option row keyed by its value — catalog labels can repeat (two coins are
 * both «اتنا») — with the code beside a label that differs from it.
 */
export const codedOption =
  (options: RuleOption[]) =>
  ({ key: _key, ...props }: HTMLAttributes<HTMLLIElement> & { key: Key }, value: string) => {
    const label = options.find((o) => o.value === value)?.label ?? value;
    return (
      <li {...props} key={value}>
        <Box component="span" sx={{ flex: 1 }}>
          {label}
        </Box>
        {label !== value && (
          <Typography component="span" variant="caption" dir="ltr" sx={{ color: 'text.disabled' }}>
            {value}
          </Typography>
        )}
      </li>
    );
  };

export const ScalarInput: FC<ScalarProps> = ({
  kind,
  options,
  value,
  onChange,
  label,
  error,
  required,
  placeholder,
  unit,
  boolLabels,
  min,
  max,
}) => {
  const { t } = useTranslate('common');
  // The unit sits where an unraised label would, so the label stays raised.
  const unitSlot = unit
    ? {
        input: { endAdornment: <InputAdornment position="end">{unit}</InputAdornment> },
        inputLabel: { shrink: true },
      }
    : {};

  switch (kind) {
    case 'bool':
      return (
        <TextField
          select
          size="small"
          fullWidth
          label={label}
          required={required}
          value={value === true ? 'true' : value === false ? 'false' : ''}
          onChange={(event) => onChange(event.target.value === 'true')}
          error={error}
        >
          <MenuItem value="true">{boolLabels?.true ?? t('yes')}</MenuItem>
          <MenuItem value="false">{boolLabels?.false ?? t('no')}</MenuItem>
        </TextField>
      );

    case 'enum':
      return (
        <TextField
          select
          size="small"
          fullWidth
          label={label}
          required={required}
          value={typeof value === 'string' ? value : ''}
          onChange={(event) => onChange(event.target.value)}
          error={error}
        >
          {options.map((o) => (
            <MenuItem key={o.value} value={o.value}>
              {o.label}
            </MenuItem>
          ))}
        </TextField>
      );

    case 'datetime':
      return (
        <DateTimePicker
          label={label}
          value={fromTehranIso(typeof value === 'string' ? value : null) as never}
          onChange={(next) => onChange(toTehranIso(next) ?? '')}
          format={DATE_TIME_FORMAT}
          slotProps={{
            field: { clearable: true },
            textField: {
              size: 'small',
              fullWidth: true,
              error,
              required,
              className: 'ss02',
            },
          }}
        />
      );

    case 'integer':
      return (
        <TextField
          size="small"
          fullWidth
          label={label}
          required={required}
          placeholder={placeholder}
          value={typeof value === 'number' || typeof value === 'string' ? String(value) : ''}
          onChange={(event) => {
            const text = toEnglishDigits(event.target.value).replace(/\D/g, '');
            onChange(text === '' ? '' : Number(text));
          }}
          error={error}
          dir="ltr"
          className="ss02"
          slotProps={{
            ...unitSlot,
            htmlInput: {
              inputMode: 'numeric',
              ...(min !== null && min !== undefined ? { min } : {}),
              ...(max !== null && max !== undefined ? { max } : {}),
            },
          }}
        />
      );

    case 'decimal':
      return (
        <TextField
          size="small"
          fullWidth
          label={label}
          required={required}
          placeholder={placeholder}
          value={typeof value === 'string' || typeof value === 'number' ? String(value) : ''}
          onChange={(event) => onChange(event.target.value)}
          error={error}
          dir="ltr"
          className="ss02"
          slotProps={{ ...unitSlot, htmlInput: { inputMode: 'decimal' } }}
        />
      );

    default:
      return (
        <TextField
          size="small"
          fullWidth
          label={label}
          required={required}
          placeholder={placeholder}
          value={typeof value === 'string' ? value : ''}
          onChange={(event) => onChange(event.target.value)}
          error={error}
        />
      );
  }
};

// ----------------------------------------------------------------------

type ValueProps = {
  kind: RuleValueKind;
  options: RuleOption[];
  arity: 'one' | 'many' | 'range';
  value: RuleDraftValue;
  onChange: (value: RuleDraftValue) => void;
  error?: boolean;
  unit?: ReactNode;
  boolLabels?: { true: string; false: string };
};

/** Value for one leaf: a scalar, a list (IN) or a `[from, to]` pair (BETWEEN). */
export const RuleValueInput: FC<ValueProps> = ({
  kind,
  options,
  arity,
  value,
  onChange,
  error,
  unit,
  boolLabels,
}) => {
  const { t } = useTranslate('common');

  if (arity === 'many') {
    const list = (Array.isArray(value) ? value : []).map(String);
    return (
      <Autocomplete
        multiple
        size="small"
        fullWidth
        options={options.map((o) => o.value)}
        value={list}
        getOptionLabel={(v) => options.find((o) => o.value === v)?.label ?? v}
        renderOption={codedOption(options)}
        onChange={(_, next) => onChange(next)}
        renderValue={(selected, getItemProps) =>
          selected.map((v, index) => {
            const { key, ...itemProps } = getItemProps({ index }) as any;
            return (
              <Chip
                key={key}
                size="small"
                label={options.find((o) => o.value === v)?.label ?? v}
                {...itemProps}
              />
            );
          })
        }
        renderInput={(params) => (
          <TextField {...params} label={t('announcement.rule.values')} error={error} />
        )}
      />
    );
  }

  if (arity === 'range') {
    const [from, to] = Array.isArray(value) ? value : ['', ''];
    return (
      <Stack direction="row" spacing={1} sx={{ width: 1 }}>
        <ScalarInput
          kind={kind}
          options={options}
          value={from}
          label={t('announcement.rule.from')}
          error={error}
          onChange={(next) => onChange([next as string, (to ?? '') as string])}
        />
        <ScalarInput
          kind={kind}
          options={options}
          value={to}
          label={t('announcement.rule.to')}
          error={error}
          onChange={(next) => onChange([(from ?? '') as string, next as string])}
        />
      </Stack>
    );
  }

  return (
    <ScalarInput
      kind={kind}
      options={options}
      value={value}
      label={t('announcement.rule.value')}
      error={error}
      unit={unit}
      boolLabels={boolLabels}
      onChange={onChange}
    />
  );
};
