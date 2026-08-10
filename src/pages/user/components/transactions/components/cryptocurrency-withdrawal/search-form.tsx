import type { FC } from 'react';
import { defaultValues, type FormValues } from './schema';

import { useWatch, useFormContext } from 'react-hook-form';

import { Button, Grid, MenuItem } from '@mui/material';

import { useTranslate } from '@/locales';
import { CRYPTO_WITHDRAW_STATUS } from '@/constants/selects';

import { Field } from '@/components/hook-form';
import { RefreshCw } from 'lucide-react';
import { useHasActiveFormFilters } from '@/hooks/use-has-active-form-filters';

// ----------------------------------------------------------------------

interface SearchFormProps {
  onRefetch: () => void;
}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = ({ onRefetch }) => {
  const { t } = useTranslate();

  const { control, reset } = useFormContext<FormValues>();

  const statusValue = useWatch({ control, name: 'status_type' });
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
      {/* -------- Status -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 4.8 }}>
        <Field.Select name="status_type" label={t('status')} clearable>
          <MenuItem value="" sx={{ display: 'none' }} />
          {CRYPTO_WITHDRAW_STATUS.map(({ label, value }, index) => (
            <MenuItem
              disabled={value === statusValue}
              tabIndex={index}
              key={`crypto-withdraw-status-select-${value}${index}`}
              value={value}
            >
              {t(label)}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
      {/* -------- Clear form -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 2.4 }}>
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
      <Grid size={{ xs: 12, sm: 4, md: 2.4 }}>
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
