import type { FC } from 'react';
import type { FormValues } from './schema';

import { useWatch, useFormContext } from 'react-hook-form';

import { Grid } from '@mui/material';

import { useTranslate } from 'src/locales';
import { WITHDRAW_STATUS } from 'src/constants/selects';
import { useBankAccountsConfigs } from 'src/domains/bank-account/hooks/useBankAccountsConfigs';

import { Field } from 'src/components/hook-form';

// ----------------------------------------------------------------------

interface SearchFormProps {
  leftSection?: React.JSX.Element;
}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = ({ leftSection }) => {
  const { t } = useTranslate();

  const { data: bankList, isFetching: bankListLoading } = useBankAccountsConfigs();

  const { control } = useFormContext<FormValues>();
  const bankValue = useWatch({ control, name: 'bank' });
  const statusValue = useWatch({ control, name: 'status' });

  return (
    <Grid
      container
      justifyContent={{ xs: 'center', sm: 'space-evenly', md: 'start' }}
      p={2}
      spacing={2}
    >
      {/* -------- Bank -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 2.4 }}>
        <Field.Select name="bank" label={t('bank')} disabled={bankListLoading}>
          <option value="" style={{ display: 'none' }} />
          {bankList?.map(({ name, code }, index) => (
            <option
              disabled={bankValue === code}
              style={{ cursor: 'pointer' }}
              tabIndex={index}
              key={`bank accounts configs - ${code + index}`}
              value={code}
            >
              {name}
            </option>
          ))}
        </Field.Select>
      </Grid>

      {/* -------- Status -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 2.4 }}>
        <Field.Select name="status" label={t('status')}>
          <option value="" style={{ display: 'none' }} />
          {WITHDRAW_STATUS.map(({ label, value }, index) => (
            <option
              disabled={value === statusValue}
              style={{ cursor: 'pointer' }}
              tabIndex={index}
              key={`latest mock select - ${value + index}`}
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
      {/* -------- Left Section -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 2.4 }}>{leftSection}</Grid>
    </Grid>
  );
};
