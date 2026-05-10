import type { FC } from 'react';
import type { FormValues } from './schema';

import { useFormContext } from 'react-hook-form';

import { Grid, Button } from '@mui/material';

import { useTranslate } from 'src/locales';
import { NOTIFICATION_TYPE, NOTIFICATION_STATUS } from 'src/constants/selects';

import { Field } from 'src/components/hook-form';

import { defaultValues } from './schema';

// ----------------------------------------------------------------------

interface SearchFormProps {}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = () => {
  const { t } = useTranslate();

  const { reset } = useFormContext<FormValues>();

  return (
    <Grid
      container
      justifyContent={{ xs: 'center', sm: 'space-evenly', md: 'start' }}
      alignItems="start"
      p={2}
      spacing={2}
    >
      {/* -------- Search -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3, lg: 2.4 }}>
        <Field.Text name="search" label={t('search')} />
      </Grid>

      {/* -------- Statuses -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3, lg: 2.4 }}>
        <Field.Select
          name="statuses"
          label={t('statuses')}
          slotProps={{
            select: { native: true },
          }}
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
      <Grid size={{ xs: 12, sm: 6, md: 3, lg: 2.4 }}>
        <Field.Select
          name="types"
          label={t('types')}
          slotProps={{
            select: { native: true },
          }}
          disabled
        >
          <option value="" style={{ display: 'none' }} />
          {NOTIFICATION_STATUS.map((item, index) => (
            <option key={`notification_configs_category_${index}`} value={item.value}>
              {t(item.label)}
            </option>
          ))}
        </Field.Select>
      </Grid>

      {/* -------- Display -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3, lg: 2.4 }}>
        <Field.Select
          name="tags"
          label={t('tags')}
          slotProps={{
            select: { native: true },
          }}
          disabled
        >
          <option value="" style={{ display: 'none' }} />
          {NOTIFICATION_STATUS.map((item, index) => (
            <option key={`notification_configs_display_status_${index}`} value={item.value}>
              {t(item.label)}
            </option>
          ))}
        </Field.Select>
      </Grid>

      {/* -------- Reset Button -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3, lg: 2.4 }}>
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
