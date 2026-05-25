import type { FC } from 'react';
import type { FormValues } from './schema';

import { X } from 'lucide-react';
import { useWatch, useFormContext } from 'react-hook-form';

import { Grid, Button, IconButton, InputAdornment } from '@mui/material';

import { useHasActiveFormFilters } from 'src/hooks/use-has-active-form-filters';

import { useTranslate } from 'src/locales';
import {
  NOTIFICATION_TYPE,
  NOTIFICATION_CATEGORY,
  NOTIFICATION_SHOULD_PERSIST,
} from 'src/constants/selects';

import { Field } from 'src/components/hook-form';

import { defaultValues } from './schema';

// ----------------------------------------------------------------------

interface SearchFormProps {}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = () => {
  const { t } = useTranslate();

  const { control, reset, setValue } = useFormContext<FormValues>();
  const hasActiveFilters = useHasActiveFormFilters(defaultValues);

  const typeValue = useWatch({ control, name: 'type' });
  const categoryValue = useWatch({ control, name: 'category' });
  // const shouldPersistValue = useWatch({ control, name: 'shouldPersist' });

  return (
    <Grid
      container
      justifyContent={{ xs: 'center', sm: 'space-evenly', md: 'start' }}
      alignItems="start"
      p={2}
      spacing={2}
    >
      {/* -------- Type -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.Select
          name="type"
          label={t('notification-type')}
          slotProps={{
            input: {
              endAdornment: typeValue ? (
                <InputAdornment position="end" sx={{ mr: 2 }}>
                  <IconButton
                    size="small"
                    aria-label={t('clear')}
                    onClick={() => setValue('type', '' as any, { shouldDirty: true })}
                  >
                    <X size={16} />
                  </IconButton>
                </InputAdornment>
              ) : undefined,
            },
          }}
          sx={{ '& select': { pr: typeValue ? 6 : undefined } }}
        >
          <option value="" style={{ display: 'none' }} />
          {NOTIFICATION_TYPE.map(({ label, value }, index) => (
            <option
              tabIndex={index}
              disabled={value === typeValue}
              style={{ cursor: 'pointer' }}
              key={`notification_configs_display_status_${index}`}
              value={value}
            >
              {t(label)}
            </option>
          ))}
        </Field.Select>
      </Grid>

      {/* -------- Category -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.Select name="category" label={t('category')} disabled>
          <option value="" style={{ display: 'none' }} />
          {NOTIFICATION_CATEGORY.map(({ label, value }, index) => (
            <option
              tabIndex={index}
              disabled={value === categoryValue}
              style={{ cursor: 'pointer' }}
              key={`notification_configs_category_${index}`}
              value={value}
            >
              {t(label)}
            </option>
          ))}
        </Field.Select>
      </Grid>

      {/* -------- Should persist -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.Select name="shouldPersist" label={t('display')} disabled>
          <option value="" style={{ display: 'none' }} />
          {NOTIFICATION_SHOULD_PERSIST.map(({ label, value }, index) => (
            <option
              tabIndex={index}
              // disabled={value === shouldPersistValue}
              style={{ cursor: 'pointer' }}
              key={`notification_configs_should_persist_${index}`}
              value={value}
            >
              {t(label)}
            </option>
          ))}
        </Field.Select>
      </Grid>

      {/* -------- Reset Button -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Button
          fullWidth
          variant="contained"
          size="large"
          disabled={!hasActiveFilters}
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
