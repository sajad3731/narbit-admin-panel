import type { FC } from 'react';
import { defaultValues, type FormValues } from './schema';

import { useWatch, useFormContext } from 'react-hook-form';

import { Button, Grid } from '@mui/material';

import { useTranslate } from 'src/locales';
import { WITHDRAW_STATUS } from 'src/constants/selects';
import { useBankAccountsConfigs } from 'src/domains/bank-account/hooks/useBankAccountsConfigs';

import { Field } from 'src/components/hook-form';
import { useHasActiveFormFilters } from 'src/hooks/use-has-active-form-filters';
import { RefreshCw } from 'lucide-react';

// ----------------------------------------------------------------------

interface SearchFormProps {
  onRefetch: () => void;
}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = ({ onRefetch }) => {
  const { t } = useTranslate();

  const { data: bankList, isFetching: bankListLoading } = useBankAccountsConfigs();

  const { control, reset } = useFormContext<FormValues>();
  const bankValue = useWatch({ control, name: 'bank' });
  const statusValue = useWatch({ control, name: 'status' });
  const hasActiveFilters = useHasActiveFormFilters(defaultValues);

  return (
    <Grid
      container
      justifyContent={{ xs: 'center', sm: 'space-evenly', md: 'start' }}
      p={2}
      spacing={2}
      alignItems="center"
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
      <Grid size={{ xs: 12, sm: 4, md: 3.2 }} className="ss02">
        <Field.DateRangePicker
          startName="from"
          endName="to"
          startLabel={t('from-date')}
          endLabel={t('to-date')}
        />
      </Grid>
      {/* -------- Clear form -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 2 }}>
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
      {/* -------- Refetch -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 2 }}>
        <Button
          startIcon={<RefreshCw size={16} />}
          onClick={onRefetch}
          variant="contained"
          size="large"
          fullWidth
        >
          {t('update')}
        </Button>
      </Grid>
    </Grid>
  );
};
