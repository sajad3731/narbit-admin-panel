import type { FC } from 'react';
import type { FormValues } from '../schema';

import { useFormContext } from 'react-hook-form';

import { Button, Grid } from '@mui/material';

import { useHasActiveFormFilters } from '@/hooks/use-has-active-form-filters';

import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';

import { MANUAL_TRADE_STATUS } from '@/constants/selects';
import { defaultValues } from '../schema';

// ----------------------------------------------------------------------

interface SearchFormProps {}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = () => {
  const { t } = useTranslate('common');

  const { reset } = useFormContext<FormValues>();
  const hasActiveFilters = useHasActiveFormFilters(defaultValues);

  return (
    <Grid
      container
      spacing={2}
      sx={{
        justifyContent: { xs: 'center', sm: 'space-evenly', md: 'space-between' },
        alignItems: 'center',
        p: 2,
      }}
    >
      {/* -------- Search — the endpoint matches on the user's phone number -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.Text name="search" label={t('user-search')} clearable />
      </Grid>
      {/* -------- Status types -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
        <Field.MultiSelect
          name="status_types"
          label={t('statuses')}
          clearable
          options={MANUAL_TRADE_STATUS.map(({ label, value }) => ({
            label: t(label),
            value,
          }))}
        />
      </Grid>
      {/* -------- Created-at range -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 4.5 }} className="ss02">
        <Field.DateRangePicker
          startName="created_at_from"
          endName="created_at_to"
          startLabel={t('from-date')}
          endLabel={t('to-date')}
          clearable
        />
      </Grid>
      {/* -------- Clear form -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 2 }}>
        <Button
          fullWidth
          variant="contained"
          size="large"
          disabled={!hasActiveFilters}
          onClick={() => {
            reset(defaultValues);
          }}
        >
          {t('remove-all-filters')}
        </Button>
      </Grid>
    </Grid>
  );
};
