import type { FC } from 'react';

import { useFormContext, useWatch } from 'react-hook-form';

import { Grid, MenuItem } from '@mui/material';

import { WITHDRAW_STATUS } from '@/constants/selects';
import { useBankAccountsConfigs } from '@/domains/bank-account/hooks/useBankAccountsConfigs';
import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';

import type { FormValues } from './schema';

// ----------------------------------------------------------------------

export const TomanWithdrawalFilters: FC = () => {
  const { t } = useTranslate('common');

  const { data: bankList, isFetching: bankListLoading } = useBankAccountsConfigs();

  const { control } = useFormContext<FormValues>();
  const bankValue = useWatch({ control, name: 'bank' });
  const statusValue = useWatch({ control, name: 'status' });

  return (
    <Grid container spacing={2} sx={{ alignItems: 'center', justifyContent: 'right' }}>
      {/* -------- Bank -------- */}
      <Grid size={{ xs: 12, sm: 3, md: 4, lg: 3 }}>
        <Field.Select name="bank" label={t('bank')} disabled={bankListLoading} clearable>
          <MenuItem value="" sx={{ display: 'none' }} />
          {bankList?.map(({ name, code }) => (
            <MenuItem
              key={`toman-withdrawal-bank-${code}`}
              disabled={bankValue === code}
              value={code}
            >
              {name}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
      {/* -------- Status -------- */}
      <Grid size={{ xs: 12, sm: 3, md: 4, lg: 3 }}>
        <Field.Select name="status" label={t('status')} clearable>
          <MenuItem value="" sx={{ display: 'none' }} />
          {WITHDRAW_STATUS.map(({ label, value }) => (
            <MenuItem
              key={`toman-withdrawal-status-${value}`}
              disabled={value === statusValue}
              value={value}
            >
              {t(label)}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
      {/* -------- Date -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 5 }}>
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
