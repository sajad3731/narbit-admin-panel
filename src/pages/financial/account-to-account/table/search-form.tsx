import type { FC } from 'react';
import type { FormValues } from '../schema';

import { X, CirclePlus } from 'lucide-react';
import { useWatch, useFormContext } from 'react-hook-form';

import { Grid, Button, IconButton, InputAdornment } from '@mui/material';

import { useTranslate } from 'src/locales';
import { DEPOSIT_TYPE, DEPOSIT_STATUS } from 'src/constants/selects';
import { useBankAccountsConfigs } from 'src/domains/bank-account/hooks/useBankAccountsConfigs';

import { Field } from 'src/components/hook-form';

import { defaultValues } from '../schema';

// ----------------------------------------------------------------------

interface SearchFormProps {
  onCreate?: () => void;
}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = ({ onCreate }) => {
  const { t } = useTranslate();

  const { data: bankList, isFetching: bankListLoading } = useBankAccountsConfigs();

  const { control, reset, setValue } = useFormContext<FormValues>();
  const searchValue = useWatch({ control, name: 'search' });
  const typeValue = useWatch({ control, name: 'type' });
  const statusValue = useWatch({ control, name: 'status' });
  const bankValue = useWatch({ control, name: 'bank' });

  return (
    <Grid
      container
      justifyContent={{ xs: 'center', sm: 'space-evenly', md: 'start' }}
      alignItems="start"
      p={2}
      spacing={2}
    >
      {/* -------- Search -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 2 }}>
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
      <Grid size={{ xs: 12, sm: 6, md: 2 }} className="ss02">
        <Field.Select name="status" label={t('status')}>
          <option value="" style={{ display: 'none' }} />
          {DEPOSIT_STATUS.map(({ label, value }, index) => (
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
      <Grid size={{ xs: 12, sm: 6, md: 2 }} className="ss02">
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
      {/* -------- Type -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 2 }} className="ss02">
        <Field.Select name="type" label={t('deposit-type')} clearable={false}>
          <option value="" style={{ display: 'none' }} />
          {DEPOSIT_TYPE.filter(({ value }) => value !== 'CARD_TO_CARD').map(
            ({ label, value }, index) => (
              <option
                disabled={Boolean(typeValue === value)}
                style={{ cursor: 'pointer' }}
                tabIndex={index}
                key={`deposit type select - ${value + index}`}
                value={value}
              >
                {t(label)}
              </option>
            )
          )}
        </Field.Select>
      </Grid>
      {/* -------- Actions -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 2 }}>
        <Button
          fullWidth
          variant="contained"
          size="large"
          onClick={() => {
            reset(defaultValues);
          }}
          sx={{ mt: 0.5 }}
        >
          {t('remove-all-filters')}
        </Button>
      </Grid>
      {/* -------- Modal -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 2 }}>
        <Button
          fullWidth
          variant="text"
          size="large"
          onClick={onCreate}
          sx={{ mt: 0.5 }}
          startIcon={<CirclePlus strokeWidth={1} size={16} />}
        >
          {t('manual-transaction-registration')}
        </Button>
      </Grid>
    </Grid>
  );
};
