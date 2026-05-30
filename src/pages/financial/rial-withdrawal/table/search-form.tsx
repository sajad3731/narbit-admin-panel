import type { FC } from 'react';
import type { FormValues } from '../schema';

import { X } from 'lucide-react';
import { useFormContext, useWatch } from 'react-hook-form';

import { Button, Grid, IconButton, InputAdornment } from '@mui/material';

import { useHasActiveFormFilters } from 'src/hooks/use-has-active-form-filters';

import { WITHDRAW_STATUS } from 'src/constants/selects';
import { useBankAccountsConfigs } from 'src/domains/bank-account/hooks/useBankAccountsConfigs';
import { useTranslate } from 'src/locales';

import { Field } from 'src/components/hook-form';

import { FutureActionButton } from '../../components/future-action-button';
import { defaultValues } from '../schema';

// ----------------------------------------------------------------------

interface SearchFormProps {}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = () => {
  const { t } = useTranslate('common');

  const { data: bankList, isFetching: bankListLoading } = useBankAccountsConfigs();

  const { control, reset, setValue } = useFormContext<FormValues>();
  const hasActiveFilters = useHasActiveFormFilters(defaultValues);
  const searchValue = useWatch({ control, name: 'search' });
  const statusValue = useWatch({ control, name: 'status' });
  const bankValue = useWatch({ control, name: 'bank' });

  return (
    <Grid
      container
      justifyContent={{ xs: 'center', sm: 'space-evenly', md: 'start' }}
      alignItems="center"
      p={2}
      spacing={2}
    >
      {/* -------- Search -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
        <Field.Text
          name="search"
          label={t('search')}
          slotProps={{
            input: {
              endAdornment: searchValue ? (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    aria-label={t('clear')}
                    onClick={() => setValue('search', '', { shouldDirty: true })}
                  >
                    <X size={16} />
                  </IconButton>
                </InputAdornment>
              ) : undefined,
            },
          }}
        />
      </Grid>

      {/* -------- Status -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 2.4 }} className="ss02">
        <Field.Select name="status" label={t('status')}>
          <option value="" style={{ display: 'none' }} />
          {WITHDRAW_STATUS.map(({ label, value }, index) => (
            <option
              disabled={statusValue === value}
              style={{ cursor: 'pointer' }}
              tabIndex={index}
              key={`status id select - ${value + index}`}
              value={value}
            >
              {t(label)}
            </option>
          ))}
        </Field.Select>
      </Grid>
      {/* -------- Bank -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 2.4 }} className="ss02">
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
      {/* -------- Clear form -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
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
      {/* -------- Modal -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
        <FutureActionButton
          fullWidth
          variant="text"
          size="large"
          label={t('register-new-withdrawal')}
        />
      </Grid>
    </Grid>
  );
};
