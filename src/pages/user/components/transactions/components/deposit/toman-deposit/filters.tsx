import type { FC } from 'react';

import { useFormContext, useWatch } from 'react-hook-form';

import { Grid, MenuItem } from '@mui/material';

import { DEPOSIT_STATUS, DEPOSIT_TYPE } from '@/constants/selects';
import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';

import type { FormValues } from './schema';

// ----------------------------------------------------------------------

export const TomanDepositFilters: FC = () => {
  const { t } = useTranslate('common');

  const { control } = useFormContext<FormValues>();
  const typeValue = useWatch({ control, name: 'type' });
  const statusValue = useWatch({ control, name: 'status' });

  return (
    <Grid container spacing={2} sx={{ alignItems: 'center', justifyContent: 'right' }}>
      {/* -------- Deposit type -------- */}
      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <Field.Select name="type" label={t('deposit-type')} clearable>
          <MenuItem value="" sx={{ display: 'none' }} />
          {DEPOSIT_TYPE.map(({ label, value }) => (
            <MenuItem
              key={`toman-deposit-type-${value}`}
              disabled={value === typeValue}
              value={value}
            >
              {t(label)}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
      {/* -------- Status -------- */}
      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <Field.Select name="status" label={t('status')} clearable>
          <MenuItem value="" sx={{ display: 'none' }} />
          {DEPOSIT_STATUS.map(({ label, value }) => (
            <MenuItem
              key={`toman-deposit-status-${value}`}
              disabled={value === statusValue}
              value={value}
            >
              {t(label)}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
      {/* -------- Date -------- */}
      <Grid size={{ xs: 12, sm: 6, lg: 5 }}>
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
