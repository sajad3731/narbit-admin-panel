import type { LegalIdentityStatusType } from '@/api/generated/api';
import type { MappedKybDetail } from '@/domains/verification/kyb/mappers/kyb-detail.mapper';
import type { MappedSearchKyb } from '@/domains/verification/kyb/mappers/search-kyb.mapper';
import type { FC, ReactNode } from 'react';

import { Box, Grid, Skeleton, Stack, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { TChip } from '@/components/translated-chip';

import { LegalIdentityStatusChipMapper } from '@/constants/chips';
import { toJalali } from '@/utils/date';

// ----------------------------------------------------------------------

interface FieldProps {
  label: string;
  value?: ReactNode;
  loading?: boolean;
}

const Field: FC<FieldProps> = ({ label, value, loading }) => (
  <Stack direction="column" sx={{ gap: 0.5, overflow: 'hidden' }}>
    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
      {label}
    </Typography>
    {loading ? (
      <Skeleton variant="text" width={96} />
    ) : (
      <Typography variant="subtitle2" noWrap>
        {value ?? '-'}
      </Typography>
    )}
  </Stack>
);

// ----------------------------------------------------------------------

interface SummaryCardProps {
  /** The row the flow was opened from — shown until the detail request lands. */
  row: MappedSearchKyb | null;
  detail?: MappedKybDetail;
  status?: LegalIdentityStatusType;
  loading?: boolean;
  /** Uploaded / required counter + the shortcut into the documents dialog. */
  showDocuments?: boolean;
}

export const SummaryCard: FC<SummaryCardProps> = ({
  row,
  detail,
  status,
  loading,
  showDocuments,
}) => {
  const { t } = useTranslate('common');

  const uploadedCount = detail?.total_count_uploaded_document ?? 0;
  const neededCount = detail?.total_document_needed ?? 0;
  // const isComplete = neededCount > 0 && uploadedCount >= neededCount;

  return (
    <Box
      sx={{
        bgcolor: 'background.neutral',
        borderRadius: 1,
        p: { xs: 1, sm: 2, md: 4 },
        width: '100%',
      }}
    >
      <Grid container spacing={{ xs: 2 }}>
        <Grid size={{ xs: 6, md: 4 }}>
          <Field
            label={t('representative-name')}
            value={detail?.registered_full_name ?? row?.representative_name}
            loading={loading}
          />
        </Grid>
        <Grid size={{ xs: 6, md: 4 }}>
          <Field
            label={t('contact-number')}
            value={
              <Box component="span" dir="ltr">
                {detail?.registered_phone_number ?? row?.phone}
              </Box>
            }
            loading={loading}
          />
        </Grid>
        <Grid size={{ xs: 6, md: 4 }}>
          <Field label={t('company-name')} value={detail?.name ?? row?.name} loading={loading} />
        </Grid>
        <Grid size={{ xs: 6, md: 4 }}>
          <Field
            label={t('request-date')}
            value={toJalali(detail?.created_at ?? row?.created_at)}
            loading={loading}
          />
        </Grid>

        {showDocuments ? (
          <>
            <Grid size={{ xs: 6, md: 4 }}>
              <Field
                label={t('kyb.required-documents')}
                value={
                  <Box component="span" dir="ltr">
                    {`${uploadedCount}/${neededCount}`}
                  </Box>
                }
                loading={loading}
              />
            </Grid>
            <Grid size={{ xs: 6, md: 4 }} sx={{ alignSelf: 'end' }}>
              <Field
                label={t('status')}
                value={
                  row?.status_type && (
                    <TChip size="small" {...LegalIdentityStatusChipMapper[row?.status_type]} />
                  )
                }
                loading={loading}
              />
            </Grid>
          </>
        ) : (
          status && (
            <Grid size={{ xs: 6, md: 4 }}>
              <TChip {...LegalIdentityStatusChipMapper[status]} />
            </Grid>
          )
        )}
      </Grid>
    </Box>
  );
};
