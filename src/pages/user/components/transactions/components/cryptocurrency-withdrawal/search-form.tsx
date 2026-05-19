import type { FC } from 'react';
import type { FormValues } from './schema';

import { useWatch, useFormContext } from 'react-hook-form';

import { Grid } from '@mui/material';

import { useTranslate } from 'src/locales';
import { USER_LEVEL, TRADE_STATUS } from 'src/constants/selects';

import { Field } from 'src/components/hook-form';

// ----------------------------------------------------------------------

interface SearchFormProps {
  leftSection?: React.JSX.Element;
}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = ({ leftSection }) => {
  const { t } = useTranslate();

  const { control } = useFormContext<FormValues>();

  const cryptocurrencyValue = useWatch({ control, name: 'cryptocurrency' });
  const networkValue = useWatch({ control, name: 'network' });
  const statusValue = useWatch({ control, name: 'status' });

  return (
    <Grid
      container
      justifyContent={{ xs: 'center', sm: 'space-evenly', md: 'start' }}
      p={2}
      spacing={2}
    >
      {/* -------- Cryptocurrency -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 2.4 }}>
        <Field.Select name="cryptocurrency" label={t('cryptocurrency')} disabled>
          <option value="" style={{ display: 'none' }} />
          {USER_LEVEL.map(({ label, value }, index) => (
            <option
              disabled={value === cryptocurrencyValue}
              style={{
                cursor: 'pointer',
              }}
              tabIndex={index}
              key={`latest mock select - ${value + index}`}
              value={value}
            >
              {t(label)}
            </option>
          ))}
        </Field.Select>
      </Grid>

      {/* -------- Network -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 2.4 }}>
        <Field.Select name="network" label={t('network')} disabled>
          <option value="" style={{ display: 'none' }} />
          {USER_LEVEL.map(({ label, value }, index) => (
            <option
              disabled={value === networkValue}
              style={{
                cursor: 'pointer',
              }}
              tabIndex={index}
              key={`latest mock select - ${value + index}`}
              value={value}
            >
              {t(label)}
            </option>
          ))}
        </Field.Select>
      </Grid>
      {/* -------- Status -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 2.4 }}>
        <Field.Select name="status" label={t('status')}>
          <option value="" style={{ display: 'none' }} />
          {TRADE_STATUS.map(({ label, value }, index) => (
            <option
              disabled={value === statusValue}
              style={{ cursor: 'pointer' }}
              tabIndex={index}
              key={`cryptocurrency-select-${value}${index}`}
              value={value}
            >
              {t(label)}
            </option>
          ))}
        </Field.Select>
      </Grid>
      {/* -------- Date -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 2.4 }} className="ss02">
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
      <Grid size={{ xs: 12, sm: 4, md: 2.4 }}>{leftSection}</Grid>
    </Grid>
  );
};
