import type { FC } from 'react';
import type { FormValues } from './schema';

import { useWatch, useFormContext } from 'react-hook-form';

import { Grid } from '@mui/material';

import { useTranslate } from 'src/locales';
import { DEPOSIT_TYPE } from 'src/constants/selects';

import { Field } from 'src/components/hook-form';

// ----------------------------------------------------------------------

interface SearchFormProps {
  leftSection?: React.JSX.Element;
}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = ({ leftSection }) => {
  const { t } = useTranslate();

  const { control } = useFormContext<FormValues>();

  const depositTypeValue = useWatch({ control, name: 'depositType' });

  return (
    <Grid
      container
      justifyContent={{ xs: 'center', sm: 'space-evenly', md: 'start' }}
      p={2}
      spacing={2}
    >
      {/* -------- Deposit type -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 2.4 }}>
        <Field.Select
          name="deposit-type"
          label={t('deposit-type')}
          slotProps={{
            select: { native: true },
          }}
        >
          <option value="" style={{ display: 'none' }} />
          {DEPOSIT_TYPE.map(({ label, value }, index) => (
            <option
              disabled={value === depositTypeValue}
              style={{ cursor: 'pointer' }}
              tabIndex={index}
              key={`deposit-type-select-${value}${index}`}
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
      <Grid size={{ xs: 12, sm: 4, md: 2.4 }} />
      <Grid size={{ xs: 12, sm: 4, md: 2.4 }} />
      {/* -------- Left Section -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 2.4 }}>{leftSection}</Grid>
    </Grid>
  );
};
