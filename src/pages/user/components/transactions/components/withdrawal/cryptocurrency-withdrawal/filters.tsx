import type { FC } from 'react';

import { Grid } from '@mui/material';

import { CRYPTO_WITHDRAW_STATUS } from '@/constants/selects';
import { useTranslate } from '@/locales';

import { CurrenciesAutoComplete } from '@/components/currencies-auto-complete';
import { Field } from '@/components/hook-form';

import { UnsupportedFilter } from '../../unsupported-filter';

// ----------------------------------------------------------------------

export const CryptocurrencyWithdrawalFilters: FC = () => {
  const { t } = useTranslate('common');

  return (
    <Grid container spacing={2} sx={{ alignItems: 'center', justifyContent: 'right' }}>
      {/* -------- Currency types -------- */}
      <Grid size={{ xs: 12, sm: 6, lg: 3.5 }}>
        <CurrenciesAutoComplete
          name="currency_types"
          label={t('currencies')}
          valueKey="code"
          multiple
        />
      </Grid>
      {/* -------- Status types -------- */}
      <Grid size={{ xs: 12, sm: 6, lg: 2.5 }} className="ss02">
        <Field.MultiSelect
          name="status_types"
          label={t('statuses')}
          clearable
          options={CRYPTO_WITHDRAW_STATUS.map(({ label, value }) => ({ value, label: t(label) }))}
        />
      </Grid>
      {/* -------- Network — the endpoint takes no network parameter -------- */}
      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <UnsupportedFilter label={t('network')} />
      </Grid>
      {/* -------- Date — the endpoint takes no date range either -------- */}
      <Grid size={{ xs: 12, sm: 6, lg: 2 }}>
        <UnsupportedFilter label={t('date')} />
      </Grid>
    </Grid>
  );
};
