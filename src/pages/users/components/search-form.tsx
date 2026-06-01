import type { FC } from 'react';
import type { FormValues } from './schema';

import { useFormContext, useWatch } from 'react-hook-form';

import { Grid, MenuItem } from '@mui/material';

import { useHasActiveFormFilters } from 'src/hooks/use-has-active-form-filters';

import { ACCOUNT_STATUS, USER_LEVEL } from 'src/constants/selects';
import { useTranslate } from 'src/locales';

import { Field } from 'src/components/hook-form';

import { defaultValues } from './schema';

// ----------------------------------------------------------------------

interface SearchFormProps {}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = () => {
  const { t } = useTranslate('common');

  const { control, reset } = useFormContext<FormValues>();
  const hasActiveFilters = useHasActiveFormFilters(defaultValues);
  const statusValue = useWatch({ control, name: 'status' });
  const levelValue = useWatch({ control, name: 'level' });

  return (
    <Grid
      container
      justifyContent={{ xs: 'center', sm: 'space-evenly', md: 'space-between' }}
      p={2}
      spacing={2}
      alignItems="center"
    >
      {/* -------- Search -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
        <Field.Text name="search" label={t('search')} clearable />
      </Grid>

      {/* -------- Account Status -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
        <Field.Select name="status" label={t('account-status')} clearable>
          <MenuItem value="" sx={{ display: 'none' }} />
          {ACCOUNT_STATUS.map(({ label, value }, index) => (
            <MenuItem
              disabled={statusValue === value}
              tabIndex={index}
              key={`account status select - ${value + index}`}
              value={value}
            >
              {t(label)}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>

      {/* -------- User Level -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
        <Field.Select name="level" label={t('user-level')} clearable>
          <MenuItem value="" sx={{ display: 'none' }} />
          {USER_LEVEL.map(({ label, value }, index) => (
            <MenuItem
              disabled={levelValue === value}
              tabIndex={index}
              key={`account status select - ${value + index}`}
              value={value}
            >
              {t(label)}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>

      {/* -------- Date -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 4.8 }} className="ss02">
        <Field.DateRangePicker
          startName="from"
          endName="to"
          startLabel={t('from-date')}
          endLabel={t('to-date')}
          clearable
        />
      </Grid>
    </Grid>
  );
};
