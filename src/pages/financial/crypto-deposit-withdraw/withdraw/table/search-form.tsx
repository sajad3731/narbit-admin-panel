import type { FC } from 'react';
import type { FormValues } from '../schema';

import { CirclePlus } from 'lucide-react';
import { useFormContext, useWatch } from 'react-hook-form';

import { Button, Grid, MenuItem } from '@mui/material';

import { useHasActiveFormFilters } from '@/hooks/use-has-active-form-filters';

import { CRYPTO_WITHDRAW_STATUS, NETWORK_CURRENCY_TYPE } from '@/constants/selects';
import { useTranslate } from '@/locales';

import { CurrenciesAutoComplete } from '@/components/currencies-auto-complete';
import { Field } from '@/components/hook-form';

import { defaultValues } from '../schema';

// ----------------------------------------------------------------------

interface SearchFormProps {
  onManualEntry: () => void;
}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = ({ onManualEntry }) => {
  const { t } = useTranslate('common');

  const { control, reset } = useFormContext<FormValues>();
  const hasActiveFilters = useHasActiveFormFilters(defaultValues);
  const statusValue = useWatch({ control, name: 'status_type' });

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
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.5 }}>
        <Field.Text name="search" label={t('user-uuid')} clearable />
      </Grid>
      {/* -------- Status -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }} className="ss02">
        <Field.Select name="status_type" label={t('status')} clearable>
          <MenuItem value="" sx={{ display: 'none' }} />
          {CRYPTO_WITHDRAW_STATUS.map(({ label, value }, index) => (
            <MenuItem
              disabled={statusValue === value}
              tabIndex={index}
              key={`crypto-withdraw-status-select-${value + index}`}
              value={value}
            >
              {t(label)}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
      {/* -------- Currency, network and date: the search endpoint takes none of
                   the three, so they stand disabled until it does. -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 1.5 }}>
        <CurrenciesAutoComplete
          name="currency_type"
          label={t('currency')}
          valueKey="code"
          disabled
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 1.5 }}>
        <Field.Select name="network_currency_type" label={t('network')} disabled>
          <MenuItem value="" sx={{ display: 'none' }} />
          {NETWORK_CURRENCY_TYPE.map(({ label, value }) => (
            <MenuItem key={`crypto-withdraw-network-select-${value}`} value={value}>
              {t(label)}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2 }} className="ss02">
        <Field.DatePicker name="date" label={t('date')} disabled />
      </Grid>
      {/* -------- Clear form -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 1.25 }}>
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
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 1.25 }}>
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
      </Grid>
    </Grid>
  );
};
