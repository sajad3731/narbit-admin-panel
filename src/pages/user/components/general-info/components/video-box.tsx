import type { KYCVideoRejectionReasonType, KYCVideoStatusType } from '@/api/generated/api';
import { TChip } from '@/components/translated-chip';
import { VideoViewer } from '@/components/video-viewer';
import { KycVideoRejectionReasonChipMapper, KycVideoStatusChipMapper } from '@/constants/chips';
import { useTranslate } from '@/locales';
import { toJalali } from '@/utils/date';
import { Chip, Paper, Stack, Tooltip, Typography } from '@mui/material';
import { varAlpha } from 'minimal-shared/utils';
import { useState, type FC, type ReactElement } from 'react';

interface VideoBoxProps {
  title: string;
  src?: string;
  verificationState?: KYCVideoStatusType | null;
  rejectReason?: KYCVideoRejectionReasonType | null;
  challengeText?: string | null;
  attemptCount?: number | null;
  submittedAt?: string | null;
  decidedAt?: string | null;
}

export const VideoBox: FC<VideoBoxProps> = ({
  title,
  src,
  verificationState,
  rejectReason,
  challengeText,
  attemptCount,
  submittedAt,
  decidedAt,
}) => {
  const { t } = useTranslate();

  const [tooltipOpen, setTooltipOpen] = useState(false);
  const [playerOpen, setPlayerOpen] = useState(false);

  // Jibit returns these piecemeal — a video can be uploaded but not yet decided,
  // and the challenge text is only set once a challenge was issued. Rows with
  // nothing behind them are dropped so the tooltip never shows a dangling label.
  const details: { label: string; value: string }[] = [
    { label: t('kyc-video-challenge-text'), value: challengeText ?? '' },
    {
      label: t('kyc-video-attempts'),
      value: attemptCount != null ? String(attemptCount) : '',
    },
    { label: t('kyc-video-submitted-at'), value: (submittedAt && toJalali(submittedAt)) || '' },
    { label: t('kyc-video-decided-at'), value: (decidedAt && toJalali(decidedAt)) || '' },
  ].filter(({ value }) => Boolean(value));

  const video = (
    <Paper
      sx={{ backgroundColor: ({ palette }) => varAlpha(palette.background.neutralChannel, 0.4) }}
    >
      <VideoViewer
        src={src}
        title={title}
        height={186}
        onPreviewOpenChange={setPlayerOpen}
        sx={{
          border: '1px solid',
          borderColor: 'divider',
        }}
      />
    </Paper>
  );

  const withTooltip = (children: ReactElement) =>
    details.length ? (
      <Tooltip
        arrow
        placement="top"
        // Opening the player leaves the pointer sitting on the card, so the
        // tooltip gets no mouse-leave — and MUI's scroll lock shifts the layout,
        // which fires a fresh mouseover that re-opens it over the dialog. Closing
        // on click alone loses that race; the player state has to gate it.
        open={tooltipOpen && !playerOpen}
        onOpen={() => setTooltipOpen(true)}
        onClose={() => setTooltipOpen(false)}
        title={
          <Stack direction="column" sx={{ rowGap: 0.5, py: 0.5 }}>
            {details.map(({ label, value }) => (
              <Stack key={label} direction="row" sx={{ columnGap: 1 }}>
                <Typography variant="caption" sx={{ color: 'inherit', opacity: 0.7 }}>
                  {label}:
                </Typography>
                <Typography variant="caption" sx={{ color: 'inherit', fontWeight: 'bold' }}>
                  {value}
                </Typography>
              </Stack>
            ))}
          </Stack>
        }
      >
        {children}
      </Tooltip>
    ) : (
      children
    );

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
              label={`${t('kyc-video-status-type.REJECTED')}: ${
                rejectReason
                  ? t(KycVideoRejectionReasonChipMapper[rejectReason].label as string)
                  : '-'
              }`}
            />
          ) : (
            <TChip {...KycVideoStatusChipMapper[verificationState]} />
          )
        ) : null}
      </Stack>
      {withTooltip(video)}
    </>
  );
};
