import type { FC } from 'react';
import type { FormValues } from '../schema';

import { CirclePlus } from 'lucide-react';
import { useFormContext, useWatch } from 'react-hook-form';

import { Button, Grid, MenuItem } from '@mui/material';

import { useHasActiveFormFilters } from '@/hooks/use-has-active-form-filters';

import {
  CRYPTO_WITHDRAW_STATUS,
  MANUAL_VERIFIED_CRYPTO_WITHDRAW_REQUEST,
} from '@/constants/selects';
import { useTranslate } from '@/locales';

import { CurrenciesAutoComplete } from '@/components/currencies-auto-complete';
import { Field } from '@/components/hook-form';

import { defaultValues } from '../schema';
import { Can } from '@/auth/guard';

// ----------------------------------------------------------------------

interface SearchFormProps {
  onManualEntry: () => void;
}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = ({ onManualEntry }) => {
  const { t } = useTranslate('common');

  const { control, reset } = useFormContext<FormValues>();
  const hasActiveFilters = useHasActiveFormFilters(defaultValues);
  const manualVerifiedValue = useWatch({ control, name: 'manual_verified' });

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
      {/* -------- Search — the endpoint only knows the user's UUID -------- */}
      {/* <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.5 }}>
        <Field.Text name="search" label={t('user-uuid')} clearable />
      </Grid> */}
      {/* -------- Manual verified -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4, xl: 1.5 }} className="ss02">
        <Field.Select name="manual_verified" label={t('verification-type')} clearable>
          <MenuItem value="" sx={{ display: 'none' }} />
          {MANUAL_VERIFIED_CRYPTO_WITHDRAW_REQUEST.map(({ label, value }, index) => (
            <MenuItem
              disabled={manualVerifiedValue === value}
              tabIndex={index}
              key={`crypto-withdraw-status-select-${value + index}`}
              value={value}
            >
              {t(label)}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
      {/* -------- Status type -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4, xl: 3.75 }} className="ss02">
        <Field.MultiSelect
          name="status_types"
          label={t('statuses')}
          clearable
          options={CRYPTO_WITHDRAW_STATUS.map(({ label, value }) => ({
            value,
            label: t(label),
          }))}
        />
      </Grid>
      {/* -------- Currency type -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4, xl: 3.75 }}>
        <CurrenciesAutoComplete
          name="currency_types"
          label={t('currencies')}
          valueKey="code"
          multiple
        />
      </Grid>
      {/* -------- Clear form -------- */}
      <Grid size={{ xs: 5, sm: 6, md: 4, lg: 2.4, xl: 1.5 }}>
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
      {/* -------- Manual entry -------- */}
      <Grid size={{ xs: 7, sm: 6, md: 4, lg: 2.4, xl: 1.5 }}>
        <Can perm="crypto:post:api-v1-admin-crypto-withdrawals-manual">
          <Button
            fullWidth
            variant="text"
            size="large"
            startIcon={<CirclePlus size={18} />}
            onClick={onManualEntry}
            sx={{ textWrap: 'nowrap' }}
          >
            {t('manual-transaction-submit')}
          </Button>
        </Can>
      </Grid>
    </Grid>
  );
};
