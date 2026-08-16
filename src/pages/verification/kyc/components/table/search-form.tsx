import type { FC } from 'react';

import { useFormContext, useWatch, type Path } from 'react-hook-form';

import { Button, Grid, MenuItem } from '@mui/material';

import { useHasActiveFormFilters } from '@/hooks/use-has-active-form-filters';

import { KYC_ACCESS_STATUS, KYC_FLOW_TYPE, KYC_VIDEO_STATUS } from '@/constants/selects';
import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';

import type { FormValues } from '../schema';
import { defaultValues } from '../schema';

// ----------------------------------------------------------------------

interface FilterSelectProps {
  name: Path<FormValues>;
  label: string;
  options: readonly { label: string; value: string }[];
}

/** A clearable select whose currently-selected option is disabled in the list. */
const FilterSelect: FC<FilterSelectProps> = ({ name, label, options }) => {
  const { t } = useTranslate();
  const { control } = useFormContext<FormValues>();
  const value = useWatch({ control, name });

  return (
    <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
      <Field.Select name={name} label={label} clearable>
        <MenuItem value="" sx={{ display: 'none' }} />
        {options.map((option, index) => (
          <MenuItem
            tabIndex={index}
            disabled={value === option.value}
            key={`${name}_${option.value}`}
            value={option.value}
          >
            {t(option.label)}
          </MenuItem>
        ))}
      </Field.Select>
    </Grid>
  );
};

// ----------------------------------------------------------------------

interface SearchFormProps {
  allRequests: boolean;
}

export const SearchForm: FC<SearchFormProps> = ({ allRequests }) => {
  const { t } = useTranslate();

  const { reset } = useFormContext<FormValues>();
  const hasActiveFilters = useHasActiveFormFilters(defaultValues);

  return (
    <Grid
      container
      spacing={2}
      sx={{
        justifyContent: { xs: 'center', sm: 'space-evenly', md: 'start' },
        alignItems: 'start',
        p: 2,
      }}
    >
      <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
        <Field.Text name="search" label={t('search')} clearable />
      </Grid>

      {allRequests && (
        <>
          <FilterSelect
            name="national_card_assess_type"
            label={t('national-card-status')}
            options={KYC_ACCESS_STATUS}
          />
          <FilterSelect
            name="consent_document_assess_type"
            label={t('commitment-status')}
            options={KYC_ACCESS_STATUS}
          />
          <FilterSelect name="kyc_flow_type" label={t('kyc-flow-type')} options={KYC_FLOW_TYPE} />
          <FilterSelect
            name="kyc_video_status_type"
            label={t('kyc-video-status')}
            options={KYC_VIDEO_STATUS}
          />
          <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
            <Field.Text
              name="national_card_serial_number"
              label={t('national-card-serial')}
              clearable
            />
          </Grid>
        </>
      )}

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
