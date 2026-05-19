import type { FC } from 'react';
import type { FormValues } from './schema';

import { useWatch, useFormContext } from 'react-hook-form';

import { Grid } from '@mui/material';

import { useTranslate } from 'src/locales';
import { USER_LEVEL } from 'src/constants/selects';

import { Field } from 'src/components/hook-form';

// ----------------------------------------------------------------------

interface SearchFormProps {
  leftSection?: React.JSX.Element;
}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = ({ leftSection }) => {
  const { t } = useTranslate();

  const { control } = useFormContext<FormValues>();

  const networkValue = useWatch({ control, name: 'network' });

  return (
    <Grid
      container
      justifyContent={{ xs: 'center', sm: 'space-evenly', md: 'start' }}
      p={2}
      spacing={2}
    >
      {/* -------- Search -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 3 }}>
        <Field.Text name="search" label={t('search')} />
      </Grid>

      {/* -------- Network -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 3 }}>
        <Field.Select name="network" label={t('network')} disabled>
          <option value="" style={{ display: 'none' }} />
          {USER_LEVEL.map(({ label, value }, index) => (
            <option
              disabled={value === networkValue}
              style={{
                cursor: 'pointer',
              }}
              tabIndex={index}
              key={`trade_network_select_${value}_${index}`}
              value={value}
            >
              {label}
            </option>
          ))}
        </Field.Select>
      </Grid>
      {/* -------- Date -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 3 }} className="ss02">
        <Field.DatePicker
          name="date"
          label={t('date')}
          // format="YYYY/MM/DD"
          format="yyyy/MM/dd" // یا "yyyy-MM-dd" یا هر فرمت دلخواه
          disableFuture
          closeOnSelect
        />
      </Grid>
      {/* -------- Left Section -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 3 }}>{leftSection}</Grid>
    </Grid>
  );
};
