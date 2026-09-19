import type { FC } from 'react';

import { Grid, MenuItem } from '@mui/material';

import { useTranslate } from '@/locales';

import { CurrenciesAutoComplete } from '@/components/currencies-auto-complete';
import { Field } from '@/components/hook-form';

import { TRANSFER_DIRECTION } from './schema';

// ----------------------------------------------------------------------

export const AllInternalTransfersFilters: FC = () => {
  const { t } = useTranslate('common');

  return (
    <Grid container spacing={2} sx={{ alignItems: 'center', justifyContent: 'right' }}>
      {/* -------- Direction — always set, the endpoint needs one side -------- */}
      <Grid size={{ xs: 12, sm: 6, lg: 2.5 }}>
        <Field.Select name="direction" label={t('transactions.direction')}>
          {TRANSFER_DIRECTION.map(({ label, value }) => (
            <MenuItem key={`internal-transfer-direction-${value}`} value={value}>
              {t(label)}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
      {/* -------- Currency -------- */}
      <Grid size={{ xs: 12, sm: 6, lg: 3.5 }}>
        <CurrenciesAutoComplete name="currency_type" label={t('currency')} valueKey="code" />
      </Grid>
      {/* -------- Date -------- */}
      <Grid size={{ xs: 12, lg: 6 }}>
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
