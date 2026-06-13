import type { FC } from 'react';

import { useFormContext, useWatch } from 'react-hook-form';

import { Grid, Button, MenuItem } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Field } from 'src/components/hook-form';

import { type MovementsFiltersValues, buildDefaultMovementsFilters } from '../schema';
import { INVENTORY_MOVEMENT } from 'src/constants/selects';

interface MovementsSearchFormProps {
  providerOptions: string[];
  currencyOptions: string[];
}

export const MovementsSearchForm: FC<MovementsSearchFormProps> = ({
  providerOptions,
  currencyOptions,
}) => {
  const { t } = useTranslate('common');
  const { control, reset } = useFormContext<MovementsFiltersValues>();

  const movementTypeValue = useWatch({ control, name: 'movementType' });

  return (
    <Grid
      container
      spacing={2}
      sx={{
        p: 2,
        alignItems: 'start',
      }}
    >
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.Autocomplete
          name="providerName"
          label={t('inventory.provider')}
          options={providerOptions}
          freeSolo
          getOptionLabel={(option) => (typeof option === 'string' ? option : '')}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.Autocomplete
          name="currencyType"
          label={t('inventory.currency')}
          options={currencyOptions}
          freeSolo
          getOptionLabel={(option) => (typeof option === 'string' ? option : '')}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.Select name="movementType" label={t('inventory.movement-type')} clearable>
          <MenuItem value="" sx={{ display: 'none' }} />
          {INVENTORY_MOVEMENT.map(({ label, value }, index) => (
            <MenuItem
              disabled={movementTypeValue === value}
              tabIndex={index}
              key={`status id select - ${value + index}`}
              value={value}
            >
              {t(label)}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.Text name="referenceUuid" label={t('inventory.search-by-reference')} />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.DatePicker name="from" label={t('inventory.from')} />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.DatePicker name="to" label={t('inventory.to')} />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Button
          fullWidth
          variant="contained"
          size="large"
          sx={{ mt: 0.5 }}
          onClick={() => reset(buildDefaultMovementsFilters())}
        >
          {t('remove-all-filters')}
        </Button>
      </Grid>
    </Grid>
  );
};
