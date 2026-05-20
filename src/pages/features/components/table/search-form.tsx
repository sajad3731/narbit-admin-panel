import type { FC } from 'react';
import type { FormValues } from './schema';

import { useFormContext } from 'react-hook-form';

import { Grid, Button } from '@mui/material';

import { useHasActiveFormFilters } from 'src/hooks/use-has-active-form-filters';

import { useTranslate } from 'src/locales';
import { FEATURE_BADGE, NOTIFICATION_TYPE, FEATURE_DISPLAY_TYPE } from 'src/constants/selects';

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
      justifyContent={{ xs: 'center', sm: 'space-evenly', md: 'start' }}
      alignItems="start"
      p={2}
      spacing={2}
    >
      {/* -------- Search -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3, lg: 2.4 }}>
        <Field.Text name="search" label={t('search')} />
      </Grid>

      {/* -------- Display Type -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3, lg: 2.4 }}>
        <Field.MultiSelect
          name="displayTypes"
          label={t('statuses')}
          options={FEATURE_DISPLAY_TYPE.map(({ label, value }) => ({
            value,
            label: t(label),
          }))}
        />
      </Grid>

      {/* -------- Kinds -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3, lg: 2.4 }}>
        <Field.Select
          name="kinds"
          label={t('kinds')}
          slotProps={{
            select: { native: true },
          }}
          disabled
        >
          <option value="" style={{ display: 'none' }} />
          {NOTIFICATION_TYPE.map((item, index) => (
            <option key={`notification_configs_display_status_${index}`} value={item.value}>
              {t(item.label)}
            </option>
          ))}
        </Field.Select>
      </Grid>

      {/* -------- Badge -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3, lg: 2.4 }}>
        <Field.MultiSelect
          name="badges"
          label={t('badge')}
          options={FEATURE_BADGE.map(({ label, value }) => ({
            value,
            label: t(label),
          }))}
        />
      </Grid>

      {/* -------- Reset Button -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3, lg: 2.4 }}>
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
