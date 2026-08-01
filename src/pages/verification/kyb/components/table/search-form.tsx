import type { FC } from 'react';

import { useFormContext } from 'react-hook-form';

import { Button, Grid } from '@mui/material';

import { useHasActiveFormFilters } from '@/hooks/use-has-active-form-filters';

import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';

import { LEGAL_IDENTITY_STATUS } from '@/constants/selects';
import type { FormValues } from '../schema';
import { defaultValues } from '../schema';

// ----------------------------------------------------------------------

interface SearchFormProps {}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = () => {
  const { t } = useTranslate();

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
      {/* -------- Search -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.Text name="search" label={t('search')} clearable />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
        <Field.MultiSelect
          name="status_types"
          label={t('statuses')}
          clearable
          options={LEGAL_IDENTITY_STATUS.map(({ label, value }) => ({
            label: t(label),
            value,
          }))}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4.5 }}>
        <Field.DateRangePicker
          startName="created_at_from"
          endName="created_at_to"
          startLabel={t('from-date')}
          endLabel={t('to-date')}
          clearable
        />
      </Grid>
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
