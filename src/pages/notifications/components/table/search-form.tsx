import type { FC } from 'react';
import type { FormValues } from './schema';

import { useFormContext, useWatch } from 'react-hook-form';

import { Button, Grid, MenuItem } from '@mui/material';

import { useHasActiveFormFilters } from 'src/hooks/use-has-active-form-filters';

import { ACTIVATION_STATUS, NOTIFICATION_TYPE } from 'src/constants/selects';
import { useTranslate } from 'src/locales';

import { Field } from 'src/components/hook-form';

import { defaultValues } from './schema';

// ----------------------------------------------------------------------

interface SearchFormProps {}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = () => {
  const { t } = useTranslate();

  const { control, reset } = useFormContext<FormValues>();
  const hasActiveFilters = useHasActiveFormFilters(defaultValues);

  const statusValue = useWatch({ control, name: 'status' });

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
      {/* -------- Type -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 6 }}>
        <Field.Autocomplete
          name="type"
          label={t('notification-type')}
          options={NOTIFICATION_TYPE}
          valueKey="value"
          getOptionLabel={(option) => (option?.label ? t(option.label) : '')}
          isOptionEqualToValue={(option, value) => option.value === value?.value}
          clearable
        />
      </Grid>
      {/* -------- Should persist -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <Field.Select name="status" label={t('display')} clearable disabled>
          <MenuItem value="" sx={{ display: 'none' }} />
          {ACTIVATION_STATUS.map(({ label, value }, index) => (
            <MenuItem
              disabled={value === statusValue}
              tabIndex={index}
              key={`notification_configs_should_persist_${index}`}
              value={value}
            >
              {t(label)}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
      {/* -------- Reset Button -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 2 }}>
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
