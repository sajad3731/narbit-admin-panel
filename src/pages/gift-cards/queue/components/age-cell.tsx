import type { QueueItemDTO } from '@/domains/gift-cards/api/types';
import type { FC } from 'react';

import { useEffect, useState } from 'react';

import { Typography } from '@mui/material';

import { OPEN_STATUSES, SLA_WARNING_RATIO } from '@/domains/gift-cards/constants';
import { useTranslate } from '@/locales';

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
  row: Pick<QueueItemDTO, 'created_at' | 'completed_at' | 'status_type'>;
  slaMinutes: number;
}

/**
 * Ticks on its own so the whole table does not re-render. Only an open order runs
 * against the SLA; a finished one shows how long it took, uncoloured.
 */
export const AgeCell: FC<AgeCellProps> = ({ row, slaMinutes }) => {
  const { t } = useTranslate('common');

  const open = OPEN_STATUSES.includes(row.status_type);
  const now = useNow(open);

  const end = !open && row.completed_at ? Date.parse(row.completed_at) : now;
  const minutes = Math.max(0, Math.floor((end - Date.parse(row.created_at)) / 60_000));
  const hours = Math.floor(minutes / 60);

  return (
    <Typography
      variant="body2"
      noWrap
      className="ss02"
      sx={{
        color: open ? severity(minutes, slaMinutes) : 'text.secondary',
        fontWeight: open && minutes >= slaMinutes ? 600 : 400,
      }}
    >
      {hours
        ? t('gift-card.queue.age-hours', { hours, minutes: minutes % 60 })
        : t('gift-card.queue.age-minutes', { minutes })}
    </Typography>
  );
};
