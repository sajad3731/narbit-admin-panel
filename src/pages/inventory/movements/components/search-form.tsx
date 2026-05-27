import type { FC } from 'react';

import { useFormContext } from 'react-hook-form';

import { Grid, Button, MenuItem } from '@mui/material';

import { useTranslate } from 'src/locales';
import { INVENTORY_MOVEMENT_TYPES } from 'src/domains/inventory/types';

import { Field } from 'src/components/hook-form';

import { type MovementsFiltersValues, buildDefaultMovementsFilters } from '../schema';

interface MovementsSearchFormProps {
  providerOptions: string[];
  currencyOptions: string[];
}

export const MovementsSearchForm: FC<MovementsSearchFormProps> = ({
  providerOptions,
  currencyOptions,
}) => {
  const { t } = useTranslate('common');
  const { reset } = useFormContext<MovementsFiltersValues>();

  return (
    <Grid container spacing={2} p={2} alignItems="start">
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
        <Field.Select name="movementType" label={t('inventory.movement-type')}>
          <MenuItem value="">{t('all')}</MenuItem>
          {INVENTORY_MOVEMENT_TYPES.map((type) => (
            <MenuItem key={type} value={type}>
              {t(`inventory.movement-types.${type}`)}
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
