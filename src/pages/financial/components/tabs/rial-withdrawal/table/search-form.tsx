import type { FC } from 'react';
import type { FormValues } from '../schema';

import { useFormContext, useWatch } from 'react-hook-form';

import { Button, Grid, MenuItem } from '@mui/material';

import { useHasActiveFormFilters } from '@/hooks/use-has-active-form-filters';

import { WITHDRAW_STATUS } from '@/constants/selects';
import { useBankAccountsConfigs } from '@/domains/bank-account/hooks/useBankAccountsConfigs';
import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';

import { defaultValues } from '../schema';
import { Can } from '@/auth/guard';

// ----------------------------------------------------------------------

interface SearchFormProps {
  openNewFiatWithdrawModal: () => void;
}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = ({ openNewFiatWithdrawModal }) => {
  const { t } = useTranslate('common');

  const { data: bankList, isFetching: bankListLoading } = useBankAccountsConfigs();

  const { control, reset } = useFormContext<FormValues>();
  const hasActiveFilters = useHasActiveFormFilters(defaultValues);
  const statusValue = useWatch({ control, name: 'status' });
  const bankValue = useWatch({ control, name: 'bank' });

  return (
    <Grid
      container
      spacing={2}
      sx={{
        justifyContent: { xs: 'center', sm: 'space-evenly', md: 'start' },
        alignItems: 'center',
        p: 2,
      }}
    >
      {/* -------- Search -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
        <Field.Text name="search" label={t('search')} clearable />
      </Grid>
      {/* -------- Status -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 2.4 }} className="ss02">
        <Field.Select name="status" label={t('status')} clearable>
          <MenuItem value="" sx={{ display: 'none' }} />
          {WITHDRAW_STATUS.map(({ label, value }, index) => (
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
      {/* -------- Bank -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 2.4 }} className="ss02">
        <Field.Select name="bank" label={t('bank')} disabled={bankListLoading} clearable>
          <MenuItem value="" sx={{ display: 'none' }} />
          {bankList?.map(({ name, code }, index) => (
            <MenuItem
              disabled={bankValue === code}
              tabIndex={index}
              key={`bank accounts configs - ${code + index}`}
              value={code}
            >
              {name}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
      {/* -------- Clear form -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
        <Button
          fullWidth
          variant="contained"
          size="large"
          disabled={!hasActiveFilters}
          onClick={() => {
            reset(defaultValues);
          }}
        >
          {t('remove-all-filters')}
        </Button>
      </Grid>
      {/* -------- Modal -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
        <Can
          allOf={[
            'fiat:post:api-v1-admin-fiat-withdrawals-manual',
            'user:get:api-v1-admin-bank-accounts',
            'user:get:api-v1-admin-users',
          ]}
        >
          <Button fullWidth variant="text" size="large" onClick={openNewFiatWithdrawModal}>
            {t('register-new-withdrawal')}
          </Button>
        </Can>
      </Grid>
    </Grid>
  );
};
