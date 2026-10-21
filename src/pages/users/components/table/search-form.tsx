import type { FC } from 'react';
import type { FormValues } from '../schema';

import { useFormContext, useWatch } from 'react-hook-form';

import { Grid, MenuItem } from '@mui/material';

import { ACCOUNT_STATUS, USER_LEVEL } from '@/constants/selects';
import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';

// ----------------------------------------------------------------------

interface SearchFormProps {}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = () => {
  const { t } = useTranslate('common');

  const { control } = useFormContext<FormValues>();
  // const hasActiveFilters = useHasActiveFormFilters(defaultValues);
  const statusValue = useWatch({ control, name: 'status' });
  const levelValue = useWatch({ control, name: 'level' });

  return (
    <Grid
      container
      spacing={2}
      sx={{
        justifyContent: { xs: 'center', sm: 'space-evenly', md: 'space-between' },
        p: 2,
        alignItems: 'center',
      }}
    >
      {/* -------- Search -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
        {/* In the RTL page a bare `+98…` has no strong character, so the bidi
            algorithm flips the `+` to its end; `plaintext` lays it out LTR while
            Persian names still run RTL. */}
        <Field.Text
          name="search"
          label={t('search')}
          clearable
          sx={{ '& input': { unicodeBidi: 'plaintext' } }}
        />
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
