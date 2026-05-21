import type { FC } from 'react';

import { X, CirclePlus } from 'lucide-react';
import { useWatch, useFormContext } from 'react-hook-form';

import { Grid, Button, IconButton, InputAdornment } from '@mui/material';

import { useRouter } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';
import { MARKET_CONFIGS_STATUS } from 'src/constants/selects';

import { Field } from 'src/components/hook-form';

import { defaultValues, type FormValues } from '../../schema';

// ----------------------------------------------------------------------

interface SearchFormProps {
  onCreate?: () => void;
}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = ({ onCreate }) => {
  const { t } = useTranslate();

  const { push } = useRouter();

  const { control, reset, setValue } = useFormContext<FormValues>();
  const searchValue = useWatch({ control, name: 'search' });
  const statusValue = useWatch({ control, name: 'status' });

  return (
    <Grid
      container
      justifyContent={{ xs: 'center', sm: 'space-evenly', md: 'start' }}
      alignItems="start"
      p={2}
      spacing={2}
    >
      {/* -------- Search -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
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

      {/* -------- status -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3 }} className="ss02">
        <Field.Select name="status" label={t('status')}>
          <option value="status" style={{ display: 'none' }} />
          {MARKET_CONFIGS_STATUS.map(({ label, value }, index) => (
            <option
              disabled={statusValue === value}
              style={{ cursor: 'pointer' }}
              tabIndex={index}
              key={`status id select - ${value + index}`}
              value={value}
            >
              {t(label)}
            </option>
          ))}
        </Field.Select>
      </Grid>
      {/* -------- Actions -------- */}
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
      {/* -------- Modal -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Button
          fullWidth
          variant="text"
          size="large"
          onClick={onCreate}
          sx={{ mt: 0.5 }}
          startIcon={<CirclePlus strokeWidth={1} size={16} />}
        >
          {t('create-new-market')}
        </Button>
      </Grid>
    </Grid>
  );
};
