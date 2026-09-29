import type { FC } from 'react';

import { Grid } from '@mui/material';

import { useTranslate } from '@/locales';

import { CurrenciesAutoComplete } from '@/components/currencies-auto-complete';
import { Field } from '@/components/hook-form';

// ----------------------------------------------------------------------

export const InternalTransfersFilters: FC = () => {
  const { t } = useTranslate('common');

  return (
    <Grid container spacing={2} sx={{ alignItems: 'center', justifyContent: 'right' }}>
      {/* -------- Currency -------- */}
      <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
        <CurrenciesAutoComplete name="currency_type" label={t('currency')} valueKey="code" />
      </Grid>
      {/* -------- Date -------- */}
      <Grid size={{ xs: 12, lg: 8 }}>
        <Field.DateRangePicker
          startName="created_at_from"
          endName="created_at_to"
          startLabel={t('from-date')}
          endLabel={t('to-date')}
          clearable
        />
      </Grid>
    </Grid>
  );
};
