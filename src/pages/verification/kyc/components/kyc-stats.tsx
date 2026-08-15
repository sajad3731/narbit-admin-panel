import type { KYCRequestsStatsOutputDTOV1 } from '@/api/generated/api';
import type { FC } from 'react';

import { AlarmClock, BadgeCheck, BellDot, SquareUser } from 'lucide-react';

import { Grid } from '@mui/material';

import { useTranslate } from '@/locales';

import { InfoCard } from './info-card';

// ----------------------------------------------------------------------

interface KycStatsProps {
  stats?: KYCRequestsStatsOutputDTOV1;
  loading?: boolean;
}

export const KycStats: FC<KycStatsProps> = ({ stats, loading }) => {
  const { t } = useTranslate('common');

  const cards = [
    {
      icon: <AlarmClock />,
      title: t('awaiting-review'),
      count: stats?.request_status_type_pending,
    },
    {
      icon: <BellDot />,
      title: t('card-pending'),
      count: stats?.national_card_assess_type_pending,
    },
    {
      icon: <SquareUser />,
      title: t('card-verified-commitment-pending'),
      count: stats?.consent_document_assess_type_pending,
    },
    {
      icon: <BadgeCheck />,
      title: t('completed'),
      count: stats?.request_status_type_approved,
    },
  ];

  return (
    <Grid container spacing={2}>
      {cards.map(({ icon, title, count }) => (
        <Grid key={title} size={{ xs: 6, md: 3 }}>
          <InfoCard
            icon={icon}
            title={title}
            text={`${count || 0} ${t('request')}`}
            loading={loading}
          />
        </Grid>
      ))}
    </Grid>
  );
};
