import type { FC } from 'react';

import { useFormContext, useWatch } from 'react-hook-form';

import { Grid, MenuItem } from '@mui/material';

import { TRADE_STATUS, TRADE_STRATEGY } from '@/constants/selects';
import { useTranslate } from '@/locales';

import { CurrenciesAutoComplete } from '@/components/currencies-auto-complete';
import { Field } from '@/components/hook-form';

import type { FormValues } from '../../schema';

// ----------------------------------------------------------------------

export const TradesFilters: FC = () => {
  const { t } = useTranslate('common');

  const { control } = useFormContext<FormValues>();
  const side = useWatch({ control, name: 'side' });

  // A buy pays the quote currency and receives the base one; a sell is the
  // mirror. With no side selected either field can hold any currency.
  const onlyQuote = {
    paid: side === 'BUY',
    received: side === 'SELL',
  };

  return (
    <Grid container spacing={2} sx={{ alignItems: 'center' }}>
      <Grid size={{ xs: 12, sm: 6, md: 2, lg: 2.7 }}>
        <CurrenciesAutoComplete
          name="paidCurrency"
          label={t('payment-currency')}
          showOnlyQuote={onlyQuote.paid}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 2, lg: 2.7 }}>
        <CurrenciesAutoComplete
          name="receivedCurrency"
          label={t('received-currency')}
          showOnlyQuote={onlyQuote.received}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 2, lg: 1.5 }}>
        <Field.Select name="strategy" label={t('trade-type')} clearable>
          <MenuItem value="" sx={{ display: 'none' }} />
          {TRADE_STRATEGY.map(({ label, value }) => (
            <MenuItem key={`trades-strategy-${value}`} value={value}>
              {t(label)}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 2, lg: 1.5 }}>
        <Field.Select name="status" label={t('status')} clearable>
          <MenuItem value="" sx={{ display: 'none' }} />
          {TRADE_STATUS.map(({ label, value }) => (
            <MenuItem key={`trades-status-${value}`} value={value}>
              {t(label)}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3.5 }}>
        <Field.DateRangePicker
          startName="from"
          endName="to"
          startLabel={t('from-date')}
          endLabel={t('to-date')}
          clearable
        />
      </Grid>
    </Grid>
  );
};
