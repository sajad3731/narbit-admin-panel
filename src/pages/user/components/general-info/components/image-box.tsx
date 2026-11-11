import type {
  KYCAssessStatusType,
  KYCConsentDocumentRejectionReasonType,
  KYCNationalCardRejectionReasonType,
} from '@/api/generated/api';
import { ImageViewer } from '@/components/image-viewer';
import { TChip } from '@/components/translated-chip';
import { KycAccessStatusChipMapper } from '@/constants/chips';
import { useTranslate } from '@/locales';
import { Chip, Paper, Stack, Typography } from '@mui/material';
import { varAlpha } from 'minimal-shared/utils';
import type { FC } from 'react';

interface ImageBoxProps {
  title: string;
  src?: string;
  verificationState?: KYCAssessStatusType | null;
  rejectReason?: KYCNationalCardRejectionReasonType | KYCConsentDocumentRejectionReasonType | null;
}

export const ImageBox: FC<ImageBoxProps> = ({ title, src, verificationState, rejectReason }) => {
  const { t } = useTranslate();

  return (
    <>
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 1,
        }}
      >
        <Typography
          variant="body1"
          sx={{
            fontWeight: 'bold',
          }}
        >
          {title}
        </Typography>
        {verificationState ? (
          verificationState === 'REJECTED' ? (
            <Chip
              color="error"
              label={`${t('kyc-assess-type.REJECTED')}: ${rejectReason ? t(`assess-rejection.${rejectReason}`) : '-'}`}
            />
          ) : (
            <TChip {...KycAccessStatusChipMapper[verificationState]} />
          )
        ) : null}
      </Stack>
      <Paper
        sx={{ backgroundColor: ({ palette }) => varAlpha(palette.background.neutralChannel, 0.4) }}
      >
        <ImageViewer
          src={src}
          title={title}
          height={186}
          sx={{
            border: '1px solid',
            borderColor: 'divider',
          }}
        />
      </Paper>
    </>
  );
};
