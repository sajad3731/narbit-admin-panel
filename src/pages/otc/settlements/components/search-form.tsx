import type { FC } from 'react';

import { useFormContext } from 'react-hook-form';

import { Grid, Button, MenuItem } from '@mui/material';

import { useTranslate } from 'src/locales';
import { CurrencyType } from 'src/api/generated/api';
import { TRADE_STATUS } from 'src/constants/selects';

import { Field } from 'src/components/hook-form';

import { type SettlementsFiltersValues, buildDefaultSettlementsFilters } from '../schema';

const CURRENCY_OPTIONS = Object.values(CurrencyType);

export const SettlementsSearchForm: FC = () => {
  const { t } = useTranslate('common');
  const { reset } = useFormContext<SettlementsFiltersValues>();

  const statusOptions = TRADE_STATUS.map((status) => ({
    value: status.value,
    label: t(status.label),
  }));

  return (
    <Grid container spacing={2} p={2} alignItems="start">
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.DatePicker name="from" label={t('inventory.from')} />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.DatePicker name="to" label={t('inventory.to')} />
      </Grid>

      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.Select name="sideType" label={t('side.label')}>
          <MenuItem value="">{t('all')}</MenuItem>
          <MenuItem value="BUY">{t('side.BUY')}</MenuItem>
          <MenuItem value="SELL">{t('side.SELL')}</MenuItem>
        </Field.Select>
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.Select name="strategyType" label={t('strategy')}>
          <MenuItem value="">{t('all')}</MenuItem>
          <MenuItem value="CROSS">{t('strategy-type.CROSS')}</MenuItem>
          <MenuItem value="TRIANGLE">{t('strategy-type.TRIANGLE')}</MenuItem>
        </Field.Select>
      </Grid>

      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.MultiSelect
          checkbox
          name="statusTypes"
          label={t('status')}
          options={statusOptions}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.Select name="baseCurrency" label={t('base-currency')}>
          <MenuItem value="">{t('all')}</MenuItem>
          {CURRENCY_OPTIONS.map((currency) => (
            <MenuItem key={currency} value={currency}>
              {currency}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.Select name="quoteCurrency" label={t('quote-currency')}>
          <MenuItem value="">{t('all')}</MenuItem>
          {CURRENCY_OPTIONS.map((currency) => (
            <MenuItem key={currency} value={currency}>
              {currency}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.Text name="userUuid" label={t('user-uuid')} />
      </Grid>

      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.Switch name="isParent" label={t('otc-parent-only')} />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Button
          fullWidth
          variant="contained"
          size="large"
          sx={{ mt: 0.5 }}
          onClick={() => reset(buildDefaultSettlementsFilters())}
        >
          {t('remove-all-filters')}
        </Button>
      </Grid>
    </Grid>
  );
};
