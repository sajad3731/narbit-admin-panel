import type { FC } from 'react';

import { useFormContext, useWatch } from 'react-hook-form';

import { Button, Grid, MenuItem } from '@mui/material';

import { TRADE_SIDE, TRADE_STATUS, TRADE_STRATEGY } from 'src/constants/selects';
import { useTranslate } from 'src/locales';

import { CurrenciesAutoComplete } from 'src/components/currencies-auto-complete';
import { Field } from 'src/components/hook-form';
import { defaultValues, type FormValues } from '../../schema';

export const SettlementsSearchForm: FC = () => {
  const { t } = useTranslate('common');
  const { control, reset } = useFormContext<FormValues>();

  const statusValue = useWatch({ control, name: 'status' });
  const strategyValue = useWatch({ control, name: 'strategy' });
  const sideValue = useWatch({ control, name: 'side' });

  return (
    <Grid
      container
      spacing={2}
      sx={{
        p: 2,
        alignItems: 'center',
      }}
    >
      <Grid size={{ xs: 6, sm: 4, md: 3 }}>
        <Field.DatePicker name="from" label={t('inventory.from')} />
      </Grid>
      <Grid size={{ xs: 6, sm: 4, md: 3 }}>
        <Field.DatePicker name="to" label={t('inventory.to')} />
      </Grid>
      <Grid size={{ xs: 6, sm: 4, md: 3 }}>
        <Field.Select name="side" label={t('trade-side')} clearable>
          <MenuItem value="" sx={{ display: 'none' }} />
          {TRADE_SIDE.map(({ label, value }, index) => (
            <MenuItem
              disabled={sideValue === value}
              tabIndex={index}
              key={`side id select - ${value + index}`}
              value={value}
            >
              {t(label)}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
      <Grid size={{ xs: 6, sm: 4, md: 3 }}>
        <Field.Select name="strategy" label={t('strategy')} clearable>
          <MenuItem value="" sx={{ display: 'none' }} />
          {TRADE_STRATEGY.map(({ label, value }, index) => (
            <MenuItem
              disabled={strategyValue === value}
              tabIndex={index}
              key={`strategy id select - ${value + index}`}
              value={value}
            >
              {t(label)}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
      <Grid size={{ xs: 6, sm: 4, md: 3 }}>
        <Field.Select name="status" label={t('status')} clearable>
          <MenuItem value="" sx={{ display: 'none' }} />
          {TRADE_STATUS.map(({ label, value }, index) => (
            <MenuItem
              disabled={statusValue === value}
              tabIndex={index}
              key={`status id select - ${value + index}`}
              value={value}
            >
              {t(label)}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
      <Grid size={{ xs: 6, sm: 4, md: 3 }}>
        <CurrenciesAutoComplete name="baseCurrency" label={t('base-currency')} />
      </Grid>
      <Grid size={{ xs: 6, sm: 4, md: 3 }}>
        <CurrenciesAutoComplete name="quoteCurrency" showOnlyQuote label={t('quote-currency')} />
      </Grid>
      <Grid size={{ xs: 6, sm: 4, md: 3 }}>
        <Field.Text name="userUuid" label={t('user-uuid')} />
      </Grid>
      <Grid size={{ xs: 6, sm: 4, md: 3 }}>
        <Field.Switch name="isParent" label={t('otc-parent-only')} />
      </Grid>
      <Grid size={{ xs: 6, sm: 4, md: 3 }}>
        <Button fullWidth variant="contained" size="large" onClick={() => reset(defaultValues)}>
          {t('remove-all-filters')}
        </Button>
      </Grid>
    </Grid>
  );
};
