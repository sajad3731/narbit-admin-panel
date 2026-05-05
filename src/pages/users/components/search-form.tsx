import type { FC } from 'react';

import { X } from 'lucide-react';
import { useFormContext } from 'react-hook-form';

import { Grid, Button, IconButton, InputAdornment } from '@mui/material';

import { useTranslate } from 'src/locales';
import { USER_LEVEL, ACCOUNT_STATUS } from 'src/constants/selects';

import { Field } from 'src/components/hook-form';

import { defaultValues } from './schema';

// ----------------------------------------------------------------------

interface SearchFormProps {}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = () => {
  const { t } = useTranslate();

  const { reset, watch, setValue } = useFormContext();
  const searchValue = watch('search');
  const createdAtFrom = watch('createdAtFrom');

  return (
    <Grid
      container
      justifyContent={{ xs: 'center', sm: 'space-evenly', md: 'space-between' }}
      p={2}
      spacing={2}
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

      {/* -------- Latest -------- */}
      {/* <Grid size={{ xs: 12, sm: 4, md: 3, lg: 2.4 }}>
        <Field.Select
          name="latest"
          label={t('latest')}
          slotProps={{
            select: { native: true },
          }}
        >
          <option value="" style={{ display: 'none' }} />
          {LATEST_MOCK.map((item, index) => (
            <option key={`latest mock select - ${item.value + index}`} value={item.value}>
              {item.label}
            </option>
          ))}
        </Field.Select>
      </Grid> */}

      {/* -------- Account Status -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 3, lg: 2.4 }}>
        <Field.Select
          name="status"
          label={t('account-status')}
          slotProps={{
            select: { native: true },
          }}
        >
          <option value="" style={{ display: 'none' }} />
          {ACCOUNT_STATUS.map((item, index) => (
            <option key={`account status select - ${item.value + index}`} value={item.value}>
              {t(item.label)}
            </option>
          ))}
        </Field.Select>
      </Grid>

      {/* -------- User Level -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 3, lg: 2.4 }}>
        <Field.Select
          name="level"
          label={t('user-level')}
          slotProps={{
            select: { native: true },
          }}
        >
          <option value="" style={{ display: 'none' }} />
          {USER_LEVEL.map((item, index) => (
            <option key={`account status select - ${item.value + index}`} value={item.value}>
              {t(item.label)}
            </option>
          ))}
        </Field.Select>
      </Grid>

      {/* -------- Created At -------- */}
      <Grid size={{ xs: 12, sm: 4, md: 3, lg: 2.4 }} className="ss02">
        <Field.DatePicker
          name="createdAtFrom"
          label={t('registration-date')}
          format="yyyy/MM/dd"
          disableFuture
          closeOnSelect
          slotProps={{
            field: {
              clearable: true,
              onClear: () => setValue('createdAtFrom', '', { shouldDirty: true }),
            },
            textField: {
              InputProps: createdAtFrom
                ? {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          size="small"
                          aria-label={t('clear')}
                          onClick={() => setValue('createdAtFrom', '', { shouldDirty: true })}
                        >
                          <X size={16} />
                        </IconButton>
                      </InputAdornment>
                    ),
                  }
                : undefined,
            },
          }}
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 4, md: 3, lg: 2.4 }}>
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
    </Grid>
  );
};
