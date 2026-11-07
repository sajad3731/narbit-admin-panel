import type { CardServiceQueueItemOutputDTOV1 } from '@/api/generated/api';
import type { FC } from 'react';

import { useEffect, useState } from 'react';

import { Typography } from '@mui/material';

import { OPEN_STATUSES, SLA_WARNING_RATIO } from '@/domains/gift-cards/constants';
import { useTranslate } from '@/locales';
import { toJalali } from '@/utils/date';

// ----------------------------------------------------------------------

const TICK_MS = 15_000;

const useNow = (active: boolean) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!active) return undefined;
    const timer = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => clearInterval(timer);
  }, [active]);

  return now;
};

const severity = (minutes: number, slaMinutes: number) => {
  if (minutes >= slaMinutes) return 'error.main';
  if (minutes >= slaMinutes * SLA_WARNING_RATIO) return 'warning.main';
  return 'text.primary';
};

interface AgeCellProps {
  row: Pick<CardServiceQueueItemOutputDTOV1, 'created_at' | 'status_type'>;
  slaMinutes: number;
}

/**
 * Ticks on its own so the whole table does not re-render. Only an open order runs
 * against the SLA; a finished one has no age, so it shows when it was placed.
 */
export const AgeCell: FC<AgeCellProps> = ({ row, slaMinutes }) => {
  const { t } = useTranslate('common');

  const open = OPEN_STATUSES.includes(row.status_type);
  const now = useNow(open);

  if (!open) {
    return (
      <Typography variant="body2" noWrap className="ss02" sx={{ color: 'text.secondary' }}>
        {toJalali(row.created_at, 'YYYY/MM/DD HH:mm')}
      </Typography>
    );
  }

  const minutes = Math.max(0, Math.floor((now - Date.parse(row.created_at)) / 60_000));
  const hours = Math.floor(minutes / 60);

  return (
    <Typography
      variant="body2"
      noWrap
      className="ss02"
      sx={{
        color: severity(minutes, slaMinutes),
        fontWeight: minutes >= slaMinutes ? 600 : 400,
      }}
    >
      {hours
        ? t('gift-card.queue.age-hours', { hours, minutes: minutes % 60 })
        : t('gift-card.queue.age-minutes', { minutes })}
    </Typography>
  );
};
