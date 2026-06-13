import type { FC } from 'react';
import { defaultValues, type FormValues } from './schema';

import { useWatch, useFormContext } from 'react-hook-form';

import { Button, Grid, MenuItem } from '@mui/material';

import { useTranslate } from 'src/locales';
import { USER_LEVEL } from 'src/constants/selects';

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

  const { control, reset } = useFormContext<FormValues>();

  const networkValue = useWatch({ control, name: 'network' });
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
      <Grid size={{ xs: 12, sm: 4, md: 2.4 }}>
        <Field.Text name="search" label={t('search')} clearable />
      </Grid>
      {/* -------- Network -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 2.4 }}>
        <Field.Select name="network" label={t('network')} disabled>
          <MenuItem value="" sx={{ display: 'none' }} />
          {USER_LEVEL.map(({ label, value }, index) => (
            <MenuItem
              disabled={value === networkValue}
              style={{
                cursor: 'pointer',
              }}
              tabIndex={index}
              key={`trade_network_select_${value}_${index}`}
              value={value}
            >
              {label}
            </MenuItem>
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
          clearable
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
