import type { FC } from 'react';
import type { EmailVerificationProps } from './types';
import type { VerificationStatusType } from 'src/api/generated/api';

import { Clock, BadgeCheck, ShieldCheck, AlertTriangle } from 'lucide-react';

import { Stack, Tooltip, useTheme, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

export const EmailVerification: FC<EmailVerificationProps> = ({
  email,
  emailVerification,
  stackProps,
  typographyProps,
}) => {
  const { t } = useTranslate();

  const theme = useTheme();

  const emailVerificationMapper: Record<VerificationStatusType, React.JSX.Element> = {
    APPROVED: (
      <Tooltip title={t('email-verification.approved')}>
        <ShieldCheck color={theme.palette.info.main} size={18} />
      </Tooltip>
    ),
    PENDING: (
      <Tooltip title={t('email-verification.pending')}>
        <Clock color={theme.palette.warning.main} size={18} />
      </Tooltip>
    ),
    REJECTED: (
      <Tooltip title={t('email-verification.rejected')}>
        <AlertTriangle color={theme.palette.error.main} size={18} />
      </Tooltip>
    ),
    VERIFIED: (
      <Tooltip title={t('email-verification.verified')}>
        <BadgeCheck color={theme.palette.success.main} size={18} />
      </Tooltip>
    ),
  };

  return (
    <Stack
      direction="row"
      {...stackProps}
      sx={[
        {
          alignItems: 'center',
          gap: 1,
        },
        ...(stackProps?.sx ? (Array.isArray(stackProps.sx) ? stackProps.sx : [stackProps.sx]) : []),
      ]}
    >
      {emailVerification && emailVerificationMapper[emailVerification]}
      <Typography {...typographyProps}>{email || '-'}</Typography>
    </Stack>
  );
};
