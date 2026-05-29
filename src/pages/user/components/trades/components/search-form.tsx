import type { FC } from 'react';

import { Grid } from '@mui/material';

import { useCurrencies } from 'src/domains/currencies/hooks/useCurrencies';
import { useTranslate } from 'src/locales';

import { Field } from 'src/components/hook-form';

// ----------------------------------------------------------------------

interface SearchFormProps {}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = () => {
  const { t } = useTranslate('common');

  const { data: currencies, isFetching } = useCurrencies();

  return (
    <Grid
      container
      justifyContent={{ xs: 'center', sm: 'space-evenly', md: 'start' }}
      p={2}
      gap={2}
    >
      {/* -------- Search -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 3 }}>
        <Field.Text name="search" label={t('search')} />
      </Grid>

      {/* -------- Markets -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 3 }}>
        <Field.Autocomplete
          loading={isFetching}
          name="markets"
          label={t('all-markets')}
          options={Object.values(currencies || {})}
          getOptionLabel={(option) => (option && option.persian_name ? option.persian_name : '')}
          isOptionEqualToValue={(option, value) => option === value.value}
        />
      </Grid>
      {/* -------- Date -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 3 }} className="ss02">
        <Field.DatePicker
          name="date"
          label={t('date')}
          format="yyyy/MM/dd"
          disableFuture
          closeOnSelect
        />
      </Grid>
    </Grid>
  );
};
