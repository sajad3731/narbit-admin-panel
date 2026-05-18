import type { FC } from 'react';
import type { FormValues } from '../schema';

import { X, CirclePlus } from 'lucide-react';
import { useWatch, useFormContext } from 'react-hook-form';

import { Grid, Button, IconButton, InputAdornment } from '@mui/material';

import { useTranslate } from 'src/locales';
import { FEATURE_DISPLAY_TYPE } from 'src/constants/selects';

import { Field } from 'src/components/hook-form';

import { defaultValues } from '../schema';

// ----------------------------------------------------------------------

interface SearchFormProps {
  onCreate?: () => void;
}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = ({ onCreate }) => {
  const { t } = useTranslate();

  const { control, reset, setValue } = useFormContext<FormValues>();
  const searchValue = useWatch({ control, name: 'search' });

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
        <Field.Select
          name="status"
          label={t('status')}
          slotProps={{
            select: { native: true },
          }}
        >
          <option value="status" style={{ display: 'none' }} />
          {FEATURE_DISPLAY_TYPE.map((item, index) => (
            <option key={`status id select - ${item.value + index}`} value={item.value}>
              {t(item.label)}
            </option>
          ))}
        </Field.Select>
      </Grid>
      {/* -------- Bank -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 2 }} className="ss02">
        <Field.Select
          name="bank"
          label={t('bank')}
          slotProps={{
            select: { native: true },
          }}
        >
          <option value="bank" style={{ display: 'none' }} />
          {FEATURE_DISPLAY_TYPE.map((item, index) => (
            <option key={`bank id select - ${item.value + index}`} value={item.value}>
              {t(item.label)}
            </option>
          ))}
        </Field.Select>
      </Grid>
      {/* -------- Type -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 2 }} className="ss02">
        <Field.Select
          name="type"
          label={t('deposit-type')}
          slotProps={{
            select: { native: true },
          }}
        >
          <option value="bank" style={{ display: 'none' }} />
          {FEATURE_DISPLAY_TYPE.map((item, index) => (
            <option key={`bank id select - ${item.value + index}`} value={item.value}>
              {t(item.label)}
            </option>
          ))}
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
