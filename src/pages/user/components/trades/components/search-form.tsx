import type { FC } from 'react';

import { Button, Grid } from '@mui/material';

import { useCurrencies } from 'src/domains/currencies/hooks/useCurrencies';
import { useTranslate } from 'src/locales';

import { useFormContext } from 'react-hook-form';
import { Field } from 'src/components/hook-form';
import { useHasActiveFormFilters } from 'src/hooks/use-has-active-form-filters';
import { defaultValues, type FormValues } from './schema';

// ----------------------------------------------------------------------

interface SearchFormProps {}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = () => {
  const { t } = useTranslate('common');

  const { reset } = useFormContext<FormValues>();

  const hasActiveFilters = useHasActiveFormFilters(defaultValues);

  const { data: currencies, isFetching } = useCurrencies();

  return (
    <Grid
      container
      justifyContent={{ xs: 'center', sm: 'space-evenly', md: 'start' }}
      p={2}
      spacing={2}
    >
      {/* -------- Search -------- */}
      {/* <Grid size={{ xs: 12, sm: 6, md: 2.33 }}>
        <Field.Text name="search" label={t('search')} />
      </Grid> */}

      {/* -------- Markets -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.Autocomplete
          loading={isFetching}
          name="baseCurrency"
          label={t('all-markets')}
          options={Object.values(currencies || {})}
          getOptionLabel={(option) => (option && option.persian_name ? option.persian_name : '')}
          isOptionEqualToValue={(option, value) => option === value.value}
          clearable
        />
      </Grid>
      {/* -------- Date -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 6 }} className="ss02">
        <Field.DateRangePicker
          startName="from"
          endName="to"
          startLabel={t('from-date')}
          endLabel={t('to-date')}
          clearable
        />
      </Grid>
      {/* -------- clear form -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Button
          fullWidth
          variant="contained"
          size="large"
          disabled={!hasActiveFilters}
          onClick={() => {
            reset(defaultValues);
          }}
          sx={{ mt: 0.5 }}
        >
          {t('remove-all-filters')}
        </Button>
      </Grid>
    </Grid>
  );
};
