import type { FC } from 'react';

import { X } from 'lucide-react';
import { useFormContext } from 'react-hook-form';

import { Grid, Button, IconButton, InputAdornment } from '@mui/material';

import { useHasActiveFormFilters } from 'src/hooks/use-has-active-form-filters';

import { useTranslate } from 'src/locales';
import { KYC_DOCUMENT_TYPE } from 'src/constants/selects';

import { Field } from 'src/components/hook-form';

import { defaultValues } from '../schema';

// ----------------------------------------------------------------------

interface SearchFormProps {
  allRequests: boolean;
}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = ({ allRequests }) => {
  const { t } = useTranslate();

  const { reset, watch, setValue } = useFormContext();
  const hasActiveFilters = useHasActiveFormFilters(defaultValues);
  const searchValue = watch('search');
  const dateValue = watch('date');

  return (
    <Grid
      container
      justifyContent={{ xs: 'center', sm: 'space-evenly', md: 'start' }}
      alignItems="start"
      p={2}
      spacing={2}
    >
      {/* -------- Search -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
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
      {allRequests && (
        <>
          {/* -------- National card status -------- */}
          <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
            <Field.Select
              name="nationalCardStatus"
              label={t('national-card-status')}
              slotProps={{
                select: { native: true },
              }}
            >
              <option value="" style={{ display: 'none' }} />
              {KYC_DOCUMENT_TYPE.map((item, index) => (
                <option key={`kyc_national_card_status_${index}`} value={item.value}>
                  {t(item.label)}
                </option>
              ))}
            </Field.Select>
          </Grid>

          {/* -------- Commitment status -------- */}
          <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
            <Field.Select
              name="commitmentStatus"
              label={t('commitment-status')}
              slotProps={{
                select: { native: true },
              }}
            >
              <option value="" style={{ display: 'none' }} />
              {KYC_DOCUMENT_TYPE.map((item, index) => (
                <option key={`kyc_commitment_status_${index}`} value={item.value}>
                  {t(item.label)}
                </option>
              ))}
            </Field.Select>
          </Grid>
        </>
      )}

      {/* -------- Date -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 2.4 }} className="ss02">
        <Field.DatePicker
          name="date"
          label={t('date')}
          format="yyyy/MM/dd"
          disableFuture
          closeOnSelect
          slotProps={{
            field: {
              clearable: true,
              onClear: () => setValue('date', '', { shouldDirty: true }),
            },
            textField: {
              InputProps: dateValue
                ? {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          size="small"
                          aria-label={t('clear')}
                          onClick={() => setValue('date', '', { shouldDirty: true })}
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
      <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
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
