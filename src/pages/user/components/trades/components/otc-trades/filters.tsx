import type { TradeSideType } from '@/api/generated/api';
import type { FC } from 'react';

import { Grid, MenuItem } from '@mui/material';

import { OTC_ORDER_TYPE, TRADE_STATUS, TRADE_STRATEGY } from '@/constants/selects';
import { useTranslate } from '@/locales';

import { CurrenciesAutoComplete } from '@/components/currencies-auto-complete';
import { Field } from '@/components/hook-form';

// ----------------------------------------------------------------------

interface OtcTradesFiltersProps {
  side: TradeSideType;
}

export const OtcTradesFilters: FC<OtcTradesFiltersProps> = ({ side }) => {
  const { t } = useTranslate('common');

  // A buy pays the quote currency and receives the base one; a sell is the mirror.
  const onlyQuote = {
    paid: side === 'BUY',
    received: side === 'SELL',
  };

  return (
    <Grid container spacing={2} sx={{ alignItems: 'center', p: 2 }}>
      <Grid size={{ xs: 12, sm: 6, md: 2, lg: 2.2 }}>
        <CurrenciesAutoComplete
          name="paidCurrency"
          label={t('payment-currency')}
          showOnlyQuote={onlyQuote.paid}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 2, lg: 2.2 }}>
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
        <Field.Select name="orderType" label={t('otc-order-type')} clearable>
          <MenuItem value="" sx={{ display: 'none' }} />
          {OTC_ORDER_TYPE.map(({ label, value }) => (
            <MenuItem key={`trades-order-type-${value}`} value={value}>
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
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3.1 }}>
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
