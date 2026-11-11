import type { ServiceRequestStatusType } from '@/api/generated/api';
import type { FC } from 'react';

import { Chip } from '@mui/material';

import { STATUS_CHIP } from '@/domains/gift-cards/constants';
import { useTranslate } from '@/locales';

// ----------------------------------------------------------------------

export const StatusChip: FC<{ status: ServiceRequestStatusType }> = ({ status }) => {
  const { t } = useTranslate('common');

  return (
    <Chip
      size="small"
      variant="soft"
      color={STATUS_CHIP[status]}
      label={t(`gift-card.status.${status}`)}
    />
  );
};
