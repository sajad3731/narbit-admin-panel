import type { FC } from 'react';
import type { FormValues } from './schema';

import { X } from 'lucide-react';
import { useFormContext } from 'react-hook-form';

import { Grid, Button, IconButton, InputAdornment } from '@mui/material';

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

  const { reset, watch, setValue } = useFormContext<FormValues>();

  const typeValue = watch('type');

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
            select: { native: true },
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
          {NOTIFICATION_TYPE.map((item, index) => (
            <option key={`notification_configs_display_status_${index}`} value={item.value}>
              {t(item.label)}
            </option>
          ))}
        </Field.Select>
      </Grid>

      {/* -------- Category -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.Select
          name="category"
          label={t('category')}
          slotProps={{
            select: { native: true },
          }}
          disabled
        >
          <option value="" style={{ display: 'none' }} />
          {NOTIFICATION_CATEGORY.map((item, index) => (
            <option key={`notification_configs_category_${index}`} value={item.value}>
              {t(item.label)}
            </option>
          ))}
        </Field.Select>
      </Grid>

      {/* -------- Display -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.Select
          name="status"
          label={t('display')}
          slotProps={{
            select: { native: true },
          }}
          disabled
        >
          <option value="" style={{ display: 'none' }} />
          {NOTIFICATION_SHOULD_PERSIST.map((item, index) => (
            <option key={`notification_configs_display_status_${index}`} value={item.value}>
              {t(item.label)}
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
