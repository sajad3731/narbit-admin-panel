import type { FC } from 'react';
import type { ManualTransfersFiltersValues } from '../schema';

import { useFormContext } from 'react-hook-form';

import { Button, Grid } from '@mui/material';

import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';
import { MANUAL_TRANSFER_AUDIENCE, MANUAL_TRANSFER_TYPE } from '@/constants/selects';
import { CurrenciesAutoComplete } from '@/components/currencies-auto-complete';
import { useHasActiveFormFilters } from '@/hooks/use-has-active-form-filters';

import { manualTransfersFiltersDefaults } from '../schema';

/**
 * The filters of the transfers list. Every field is named after its query
 * parameter; the search box is the one that isn't, since the detector decides
 * between a title search and a recipient's phone number by what was typed.
 */
export const ManualTransfersToolbar: FC = () => {
  const { t } = useTranslate('common');

  const { reset } = useFormContext<ManualTransfersFiltersValues>();
  const hasActiveFilters = useHasActiveFormFilters(manualTransfersFiltersDefaults);

  return (
    <Grid container spacing={2} sx={{ alignItems: 'center', p: 2 }}>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
        <Field.Text label={t('search')} name="search" fullWidth clearable />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
        <CurrenciesAutoComplete
          name="currency_types"
          label={t('currency')}
          valueKey="code"
          multiple
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
        <Field.MultiSelect
          label={t('manual-transfer.transfer-type')}
          fullWidth
          name="manual_transfer_types"
          clearable
          options={MANUAL_TRANSFER_TYPE.map(({ label, value }) => ({ value, label: t(label) }))}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
        <Field.MultiSelect
          label={t('manual-transfer.audience-type')}
          fullWidth
          name="audience_types"
          clearable
          options={MANUAL_TRANSFER_AUDIENCE.map(({ label, value }) => ({ value, label: t(label) }))}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 8, lg: 3.6 }} className="ss02">
        <Field.DateRangePicker
          startName="created_at_from"
          endName="created_at_to"
          startLabel={t('from-date')}
          endLabel={t('to-date')}
          clearable
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
        <Button
          size="large"
          fullWidth
          variant="outlined"
          disabled={!hasActiveFilters}
          onClick={() => reset(manualTransfersFiltersDefaults)}
        >
          {t('remove-all-filters')}
        </Button>
      </Grid>
    </Grid>
  );
};
