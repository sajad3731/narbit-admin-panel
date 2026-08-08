import type { KYCVideoRejectionReasonType, KYCVideoStatusType } from '@/api/generated/api';
import { TChip } from '@/components/translated-chip';
import { VideoViewer } from '@/components/video-viewer';
import { KycVideoStatusChipMapper } from '@/constants/chips';
import { useTranslate } from '@/locales';
import { Chip, Paper, Stack, Typography } from '@mui/material';
import { varAlpha } from 'minimal-shared/utils';
import type { FC } from 'react';

interface VideoBoxProps {
  title: string;
  src?: string;
  verificationState?: KYCVideoStatusType | null;
  rejectReason?: KYCVideoRejectionReasonType | null;
}

export const VideoBox: FC<VideoBoxProps> = ({ title, src, verificationState, rejectReason }) => {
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
              label={`${t('kyc-video-status-type.REJECTED')}: ${rejectReason ? t(`kyc-video-rejection.${rejectReason}`) : '-'}`}
            />
          ) : (
            <TChip {...KycVideoStatusChipMapper[verificationState]} />
          )
        ) : null}
      </Stack>
      <Paper
        sx={{ backgroundColor: ({ palette }) => varAlpha(palette.background.neutralChannel, 0.4) }}
      >
        <VideoViewer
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
