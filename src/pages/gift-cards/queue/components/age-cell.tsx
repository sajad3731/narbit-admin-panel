import type { CardServiceQueueItemOutputDTOV1 } from '@/api/generated/api';
import type { FC } from 'react';

import { useEffect, useState } from 'react';

import { AlarmClock } from 'lucide-react';

import { Stack, Typography } from '@mui/material';

import { OPEN_STATUSES, SLA_WARNING_RATIO } from '@/domains/gift-cards/constants';
import { useTranslate } from '@/locales';

import { fDateTime } from '../../utils';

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
  row: Pick<CardServiceQueueItemOutputDTOV1, 'age_seconds' | 'created_at' | 'status_type'>;
  /** When `row` was fetched: `age_seconds` is the server's answer as of that moment. */
  fetchedAt: number;
  slaMinutes: number;
}

/**
 * Ticks on its own so the whole table does not re-render. Only an open order runs
 * against the SLA; a finished one has no age, so it shows when it was placed.
 */
export const AgeCell: FC<AgeCellProps> = ({ row, fetchedAt, slaMinutes }) => {
  const { t } = useTranslate('common');

  const open = OPEN_STATUSES.includes(row.status_type);
  const now = useNow(open);

  if (!open) {
    return (
      <Typography variant="body2" noWrap className="ss02" sx={{ color: 'text.secondary' }}>
        {fDateTime(row.created_at)}
      </Typography>
    );
  }

  const seconds = row.age_seconds + Math.max(0, now - fetchedAt) / 1000;
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  const breached = minutes >= slaMinutes;

  // The icon carries the breach for anyone who can't tell the red apart.
  return (
    <Stack
      direction="row"
      spacing={0.5}
      sx={{ alignItems: 'center', color: severity(minutes, slaMinutes) }}
    >
      {breached && <AlarmClock size={16} aria-label={t('gift-card.queue.breached')} />}
      <Typography
        variant="body2"
        noWrap
        className="ss02"
        sx={{ color: 'inherit', fontWeight: breached ? 600 : 400 }}
      >
        {hours
          ? t('gift-card.queue.age-hours', { hours, minutes: minutes % 60 })
          : t('gift-card.queue.age-minutes', { minutes })}
      </Typography>
    </Stack>
  );
};
