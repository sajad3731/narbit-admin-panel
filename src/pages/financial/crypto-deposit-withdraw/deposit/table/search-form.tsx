import type { FC } from 'react';
import type { FormValues } from '../schema';

import { useFormContext } from 'react-hook-form';

import { Button, Grid } from '@mui/material';

import { useHasActiveFormFilters } from '@/hooks/use-has-active-form-filters';

import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';

import { CurrenciesAutoComplete } from '@/components/currencies-auto-complete';
import { CRYPTO_DEPOSIT_STATUS } from '@/constants/selects';
import { defaultValues } from '../schema';

// ----------------------------------------------------------------------

interface SearchFormProps {}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = () => {
  const { t } = useTranslate('common');

  const { reset } = useFormContext<FormValues>();
  const hasActiveFilters = useHasActiveFormFilters(defaultValues);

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
      {/* <Grid size={{ xs: 12, sm: 6, md: 4 }}>
        <Field.Text name="search" label={t('user-uuid')} clearable />
      </Grid> */}
      {/* -------- Currency types -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
        <CurrenciesAutoComplete
          name="currency_types"
          label={t('currencies')}
          valueKey="code"
          multiple
        />
      </Grid>
      {/* -------- Status type -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} className="ss02">
        <Field.MultiSelect
          name="status_types"
          label={t('statuses')}
          clearable
          options={CRYPTO_DEPOSIT_STATUS.map(({ label, value }) => ({
            value,
            label: t(label),
          }))}
        />
      </Grid>
      <Grid size={{ xs: 0, lg: 3 }} sx={{ display: { xs: 'none', lg: 'inline-grid' } }} />
      {/* -------- Clear form -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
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
    </Grid>
  );
};
