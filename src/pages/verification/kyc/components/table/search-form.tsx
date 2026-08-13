import type { FC } from 'react';

import { useFormContext, useWatch } from 'react-hook-form';

import { Button, Grid, MenuItem } from '@mui/material';

import { useHasActiveFormFilters } from '@/hooks/use-has-active-form-filters';

import { KYC_ACCESS_STATUS, KYC_FLOW_TYPE, KYC_VIDEO_STATUS } from '@/constants/selects';
import { useTranslate } from '@/locales';

import { Field } from '@/components/hook-form';

import type { FormValues } from '../schema';
import { defaultValues } from '../schema';

// ----------------------------------------------------------------------

interface SearchFormProps {
  allRequests: boolean;
}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = ({ allRequests }) => {
  const { t } = useTranslate();

  const { reset, control } = useFormContext<FormValues>();
  const hasActiveFilters = useHasActiveFormFilters(defaultValues);

  const nationalCardAssessTypeValue = useWatch({ control, name: 'nationalCardAssessType' });
  const commitmentDocumentStatusValue = useWatch({ control, name: 'commitmentDocumentStatus' });
  const kycFlowTypeValue = useWatch({ control, name: 'kyc_flow_type' });
  const kycVideoStatusValue = useWatch({ control, name: 'kyc_video_status_type' });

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
      {/* -------- Search -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
        <Field.Text name="search" label={t('search')} clearable />
      </Grid>
      {allRequests && (
        <>
          {/* -------- National card status -------- */}
          <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
            <Field.Select name="nationalCardAssessType" label={t('national-card-status')} clearable>
              <MenuItem value="" sx={{ display: 'none' }} />
              {KYC_ACCESS_STATUS.map(({ label, value }, index) => (
                <MenuItem
                  tabIndex={index}
                  disabled={nationalCardAssessTypeValue === value}
                  key={`kyc_national_card_status_${index}`}
                  value={value}
                >
                  {t(label)}
                </MenuItem>
              ))}
            </Field.Select>
          </Grid>

          {/* -------- Commitment status -------- */}
          <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
            <Field.Select name="commitmentDocumentStatus" label={t('commitment-status')} clearable>
              <MenuItem value="" sx={{ display: 'none' }} />
              {KYC_ACCESS_STATUS.map(({ label, value }, index) => (
                <MenuItem
                  tabIndex={index}
                  disabled={commitmentDocumentStatusValue === value}
                  key={`kyc_commitment_status_${index}`}
                  value={value}
                >
                  {t(label)}
                </MenuItem>
              ))}
            </Field.Select>
          </Grid>

          {/* -------- Kyc flow type -------- */}
          <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
            <Field.Select name="kyc_flow_type" label={t('kyc-flow-type')} clearable>
              <MenuItem value="" sx={{ display: 'none' }} />
              {KYC_FLOW_TYPE.map(({ label, value }, index) => (
                <MenuItem
                  tabIndex={index}
                  disabled={kycFlowTypeValue === value}
                  key={`kyc_flow_type_${index}`}
                  value={value}
                >
                  {t(label)}
                </MenuItem>
              ))}
            </Field.Select>
          </Grid>

          {/* -------- Kyc video status -------- */}
          <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
            <Field.Select name="kyc_video_status_type" label={t('kyc-video-status')} clearable>
              <MenuItem value="" sx={{ display: 'none' }} />
              {KYC_VIDEO_STATUS.map(({ label, value }, index) => (
                <MenuItem
                  tabIndex={index}
                  disabled={kycVideoStatusValue === value}
                  key={`kyc_video_status_${index}`}
                  value={value}
                >
                  {t(label)}
                </MenuItem>
              ))}
            </Field.Select>
          </Grid>

          {/* -------- National card serial -------- */}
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
