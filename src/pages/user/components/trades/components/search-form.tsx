import type { FC } from 'react';

import { useWatch, useFormContext } from 'react-hook-form';

import { Grid } from '@mui/material';

import { useTranslate } from 'src/locales';
import { useCurrencies } from 'src/domains/currencies/hooks/useCurrencies';

import { Field } from 'src/components/hook-form';

import { type FormValues } from './schema';

// ----------------------------------------------------------------------

interface SearchFormProps {}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = () => {
  const { t } = useTranslate('common');

  const { data: currencies, isFetching } = useCurrencies();

  const { control } = useFormContext<FormValues>();

  const marketsValue = useWatch({ control, name: 'markets' });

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
        <Field.Select name="markets" label={t('all-markets')} disabled={isFetching}>
          <option value="" style={{ display: 'none' }} />
          {currencies &&
            Object.values(currencies).map(({ code, persian_name }, index) => (
              <option
                tabIndex={index}
                style={{ cursor: 'pointer' }}
                disabled={marketsValue === code}
                key={`latest mock select - ${code + index}`}
                value={code}
              >
                {persian_name}
              </option>
            ))}
        </Field.Select>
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
