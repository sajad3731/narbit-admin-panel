import type { MappedSearchKyc } from '@/domains/verification/kyc/mappers/search-kyc.mapper';
import type { FC } from 'react';

import { Divider, Stack, Typography, useTheme } from '@mui/material';

import { toJalali } from '@/utils/date';

import { useTranslate } from '@/locales';

import { ImageViewer } from '@/components/image-viewer';

// ----------------------------------------------------------------------

interface KycRequestSummaryProps {
  row: MappedSearchKyc | null;
  imageLabel?: string | null;
  imageUrl?: string | null;
  /** The view dialog stacks the two facts on mobile; the review one does not. */
  responsiveFacts?: boolean;
}

const factSx = {
  width: '50%',
  gap: 0.5,
  justifyContent: 'center',
  alignItems: 'center',
} as const;

/**
 * The applicant + document block shared by the view and review dialogs.
 */
export const KycRequestSummary: FC<KycRequestSummaryProps> = ({
  row,
  imageLabel,
  imageUrl,
  responsiveFacts,
}) => {
  const { t } = useTranslate('common');
  const theme = useTheme();

  return (
    <>
      <Stack
        direction="column"
        sx={{ gap: 0.5, justifyContent: 'center', alignItems: 'center', py: 3 }}
      >
        <Typography variant="caption" color={theme.palette.grey[500]}>
          {t('full-name')}
        </Typography>
        <Typography variant="subtitle1">{row?.fullName}</Typography>
      </Stack>
      <Divider />
      <Stack
        direction={responsiveFacts ? { xs: 'column', sm: 'row' } : 'row'}
        divider={
          <Divider
            flexItem
            orientation="vertical"
            sx={responsiveFacts ? { display: { xs: 'none', sm: 'inline-flex' } } : undefined}
          />
        }
        sx={{ py: 3 }}
      >
        <Stack direction="column" sx={factSx}>
          <Typography variant="caption" color={theme.palette.grey[500]}>
            {t('request-date')}
          </Typography>
          <Typography variant="subtitle1">{toJalali(row?.created_at)}</Typography>
        </Stack>
        <Stack direction="column" sx={factSx}>
          <Typography variant="caption" color={theme.palette.grey[500]}>
            {t('national-code')}
          </Typography>
          <Typography variant="subtitle1">{row?.national_code || '-'}</Typography>
        </Stack>
      </Stack>
      <Divider />
      <Stack direction="column" sx={{ gap: 1, pt: 3 }}>
        <Typography variant="subtitle1">{imageLabel}</Typography>
        <ImageViewer src={imageUrl} title={imageLabel ?? undefined} />
      </Stack>
    </>
  );
};
