import type { FC } from 'react';
import type { FormValues } from './schema';

import { X } from 'lucide-react';
import { useWatch, useFormContext } from 'react-hook-form';

import { Grid, Button, IconButton, InputAdornment } from '@mui/material';

import { useHasActiveFormFilters } from 'src/hooks/use-has-active-form-filters';

import { useTranslate } from 'src/locales';
import { USER_LEVEL, ACCOUNT_STATUS } from 'src/constants/selects';

import { Field } from 'src/components/hook-form';

import { defaultValues } from './schema';

// ----------------------------------------------------------------------

interface SearchFormProps {}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = () => {
  const { t } = useTranslate('common');

  const { control, reset, setValue } = useFormContext<FormValues>();
  const hasActiveFilters = useHasActiveFormFilters(defaultValues);
  const searchValue = useWatch({ control, name: 'search' });
  const statusValue = useWatch({ control, name: 'status' });
  const levelValue = useWatch({ control, name: 'level' });

  return (
    <Grid
      container
      justifyContent={{ xs: 'center', sm: 'space-evenly', md: 'space-between' }}
      p={2}
      spacing={2}
      alignItems="center"
    >
      {/* -------- Search -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 3, lg: 2.4 }}>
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

      {/* -------- Account Status -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 3, lg: 2.4 }}>
        <Field.Select name="status" label={t('account-status')}>
          <option value="" style={{ display: 'none' }} />
          {ACCOUNT_STATUS.map(({ label, value }, index) => (
            <option
              disabled={statusValue === value}
              style={{ cursor: 'pointer' }}
              tabIndex={index}
              key={`account status select - ${value + index}`}
              value={value}
            >
              {t(label)}
            </option>
          ))}
        </Field.Select>
      </Grid>

      {/* -------- User Level -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 3, lg: 2.4 }}>
        <Field.Select name="level" label={t('user-level')}>
          <option value="" style={{ display: 'none' }} />
          {USER_LEVEL.map(({ label, value }, index) => (
            <option
              disabled={levelValue === value}
              style={{ cursor: 'pointer' }}
              tabIndex={index}
              key={`account status select - ${value + index}`}
              value={value}
            >
              {t(label)}
            </option>
          ))}
        </Field.Select>
      </Grid>

      {/* -------- Date -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 3, lg: 3.4 }} className="ss02">
        <Field.DateRangePicker
          startName="from"
          endName="to"
          startLabel={t('from-date')}
          endLabel={t('to-date')}
        />
      </Grid>

      {/* -------- Clear form -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 3, lg: 1.4 }}>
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
    </Grid>
  );
};
