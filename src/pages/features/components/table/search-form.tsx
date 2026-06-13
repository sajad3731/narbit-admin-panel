import type { FC } from 'react';
import type { FormValues } from './schema';

import { useFormContext } from 'react-hook-form';

import { Button, Grid } from '@mui/material';

import { useHasActiveFormFilters } from 'src/hooks/use-has-active-form-filters';

import { FEATURE_BADGES_VARIANTS, FEATURE_DISPLAY_TYPE } from 'src/constants/selects';
import { useTranslate } from 'src/locales';

import { Field } from 'src/components/hook-form';

import { defaultValues } from './schema';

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
        justifyContent: { xs: 'center', sm: 'space-evenly', md: 'start' },
        alignItems: 'start',
        p: 2,
      }}
    >
      {/* -------- Search -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3, lg: 3 }}>
        <Field.Text name="search" label={t('search')} clearable />
      </Grid>
      {/* -------- Display Type -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3, lg: 3 }}>
        <Field.MultiSelect
          name="displayTypes"
          label={t('statuses')}
          clearable
          options={FEATURE_DISPLAY_TYPE.map(({ label, value }) => ({
            value,
            label: t(label),
          }))}
        />
      </Grid>
      {/* -------- Badge -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3, lg: 3 }}>
        <Field.MultiSelect
          name="badge_variants"
          label={t('badge-variant')}
          clearable
          options={FEATURE_BADGES_VARIANTS.map(({ label, value }) => ({
            value,
            label: t(label),
          }))}
        />
      </Grid>
      {/* -------- Reset Button -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3, lg: 3 }}>
        <Button
          fullWidth
          variant="contained"
          size="large"
          disabled={!hasActiveFilters}
          onClick={() => {
            reset(defaultValues);
          }}
          sx={{ mt: 0.5 }}
        >
          {t('remove-all-filters')}
        </Button>
      </Grid>
    </Grid>
  );
};
