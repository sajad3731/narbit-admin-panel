import type { FC } from 'react';

import { Grid } from '@mui/material';

import { useTranslate } from 'src/locales';
import { KYC_DOCUMENT_TYPE } from 'src/constants/selects';

import { Field } from 'src/components/hook-form';

// ----------------------------------------------------------------------

interface SearchFormProps {
  allRequests: boolean;
}

// ----------------------------------------------------------------------

export const SearchForm: FC<SearchFormProps> = ({ allRequests }) => {
  const { t } = useTranslate();

  return (
    <Grid
      container
      justifyContent={{ xs: 'center', sm: 'space-evenly', md: 'start' }}
      p={2}
      spacing={2}
    >
      {/* -------- Search -------- */}
      <Grid size={{ xs: 12, sm: 6, md: 3 }}>
        <Field.Text name="search" label={t('search')} />
      </Grid>
      {allRequests && (
        <>
          {/* -------- National card status -------- */}
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Field.Select
              name="nationalCardStatus"
              label={t('national-card-status')}
              slotProps={{
                select: { native: true },
              }}
            >
              <option value="" style={{ display: 'none' }} />
              {KYC_DOCUMENT_TYPE.filter(({ value }) => value !== '').map((item, index) => (
                <option key={`kyc_national_card_status_${index}`} value={item.value}>
                  {t(item.label)}
                </option>
              ))}
            </Field.Select>
          </Grid>

          {/* -------- Commitment status -------- */}
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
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
      <Grid size={{ xs: 12, sm: 6, md: 3 }} className="ss02">
        <Field.DatePicker
          name="createdAt"
          label={t('date')}
          format="yyyy/MM/dd"
          disableFuture
          closeOnSelect
        />
      </Grid>
    </Grid>
  );
};
