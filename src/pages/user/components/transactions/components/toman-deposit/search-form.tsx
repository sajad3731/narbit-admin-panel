import type { FC } from 'react';
import { defaultValues, type FormValues } from './schema';

import { useWatch, useFormContext } from 'react-hook-form';

import { Button, Grid, MenuItem } from '@mui/material';

import { useTranslate } from 'src/locales';
import { DEPOSIT_TYPE } from 'src/constants/selects';

import { Field } from 'src/components/hook-form';
import { RefreshCw } from 'lucide-react';
import { useHasActiveFormFilters } from 'src/hooks/use-has-active-form-filters';

// ----------------------------------------------------------------------

interface SearchFormProps {
  onRefetch: () => void;
}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = ({ onRefetch }) => {
  const { t } = useTranslate();

  const { control, reset } = useFormContext<FormValues>();

  const typeValue = useWatch({ control, name: 'type' });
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
      {/* -------- Deposit type -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 2.4 }}>
        <Field.Select name="type" label={t('deposit-type')} clearable>
          <MenuItem value="" sx={{ display: 'none' }} />
          {DEPOSIT_TYPE.map(({ label, value }, index) => (
            <MenuItem
              disabled={value === typeValue}
              tabIndex={index}
              key={`deposit-type-select-${value}${index}`}
              value={value}
            >
              {t(label)}
            </MenuItem>
          ))}
        </Field.Select>
      </Grid>
      {/* -------- Date -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 4.8 }} className="ss02">
        <Field.DateRangePicker
          startName="from"
          endName="to"
          startLabel={t('from-date')}
          endLabel={t('to-date')}
          clearable
        />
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
