import type { FC } from 'react';
import { defaultValues, type FormValues } from './schema';

import { useWatch, useFormContext } from 'react-hook-form';

import { Button, Grid, MenuItem } from '@mui/material';

import { useTranslate } from '@/locales';
import { useBankAccountsConfigs } from '@/domains/bank-account/hooks/useBankAccountsConfigs';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { Field } from '@/components/hook-form';
import { PlusCircle } from 'lucide-react';
import { useHasActiveFormFilters } from '@/hooks/use-has-active-form-filters';

// ----------------------------------------------------------------------

interface SearchFormProps {
  onCreate?: () => void;
}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = ({ onCreate }) => {
  const { t } = useTranslate();

  const { data, isFetching } = useBankAccountsConfigs();

  const { control, reset } = useFormContext<FormValues>();

  const bankValue = useWatch({ control, name: 'bank' });
  const hasActiveFilters = useHasActiveFormFilters(defaultValues);

  return (
    <Grid
      container
      spacing={2}
      sx={{
        justifyContent: { xs: 'center', sm: 'space-evenly', md: 'start' },
        p: 2,
        alignItems: 'center',
      }}
    >
      {/* -------- Search -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 3 }}>
        <Field.Text name="search" label={t('search')} clearable />
      </Grid>
      {/* -------- Bank -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 3 }}>
        <Field.Select name="bank" label={t('bank')} disabled={isFetching} clearable>
          <MenuItem value="" sx={{ display: 'none' }} />
          {data?.map(({ name: label, code: value }, index) => (
            <MenuItem
              tabIndex={index}
              disabled={bankValue === value}
              key={`bank accounts configs - ${value + index}`}
              value={value}
            >
              {label}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
      <Grid size={{ xs: 12, sm: 4, md: 3 }}>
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
      {/* -------- Create -------- */}
      <Can perm={PERM.createBankAccountApiV1AdminBankAccountsPost}>
        <Grid size={{ xs: 12, sm: 4, md: 3 }}>
          <Button
            startIcon={<PlusCircle size={16} />}
            onClick={onCreate}
            variant="text"
            size="large"
            fullWidth
          >
            {t('add-account')}
          </Button>
        </Grid>
      </Can>
    </Grid>
  );
};
