import type { FC } from 'react';

import { AlarmClock } from 'lucide-react';

import { Grid, Stack, Typography } from '@mui/material';

import { useQueueAge } from '@/domains/gift-cards/hooks/useReports';
import { useTranslate } from '@/locales';
import { fNumber } from '@/utils/number';

import { toEpoch } from '../../utils';
import { StatTile } from './stat-tile';

// ----------------------------------------------------------------------

/** Now, not the period: the open queue, its breaches and its longest wait. */
export const LiveQueue: FC = () => {
  const { t } = useTranslate('common');
  const { data, isPending, dataUpdatedAt } = useQueueAge();

  const items = data?.items ?? [];
  const countOf = (status: string) =>
    items.find((item) => item.status_type === status)?.order_count ?? 0;
  const openCount = items.reduce((sum, item) => sum + item.order_count, 0);
  const breached = data?.sla_breached_count ?? 0;

  const oldest = items
    .filter((item) => item.order_count > 0 && item.oldest_created_at)
    .map((item) => toEpoch(item.oldest_created_at))
    .reduce<number | null>((min, at) => (min === null || at < min ? at : min), null);

  const waitMinutes =
    oldest === null ? null : Math.max(0, Math.floor((dataUpdatedAt - oldest) / 60_000));
  const waitText =
    waitMinutes === null
      ? '—'
      : waitMinutes >= 60
        ? t('gift-card.queue.age-hours', {
            hours: Math.floor(waitMinutes / 60),
            minutes: waitMinutes % 60,
          })
        : t('gift-card.queue.age-minutes', { minutes: waitMinutes });

  const slaMinutes = data?.sla_alert_minutes ?? 0;
  const oldestBreached = waitMinutes !== null && waitMinutes >= slaMinutes && slaMinutes > 0;

  return (
    <Stack component="section" spacing={2} aria-labelledby="gc-report-now">
      <Stack spacing={0.5}>
        <Typography id="gc-report-now" variant="h6" component="h2">
          {t('gift-card.reports.now')}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {t('gift-card.reports.now-help')}
        </Typography>
      </Stack>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <StatTile
            loading={isPending}
            label={t('gift-card.reports.open-count')}
            value={fNumber(openCount)}
            caption={t('gift-card.reports.open-caption', {
              pending: fNumber(countOf('PENDING')),
              inProgress: fNumber(countOf('IN_PROGRESS')),
            })}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <StatTile
            loading={isPending}
            label={t('gift-card.queue.breached')}
            value={fNumber(breached)}
            caption={t('gift-card.reports.sla-caption', { minutes: fNumber(slaMinutes) })}
            tone={breached ? 'error' : 'default'}
            icon={<AlarmClock size={16} aria-hidden />}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <StatTile
            loading={isPending}
            label={t('gift-card.reports.oldest-age')}
            value={waitText}
            caption={waitMinutes === null ? t('gift-card.reports.queue-empty-caption') : undefined}
            tone={oldestBreached ? 'warning' : 'default'}
            icon={<AlarmClock size={16} aria-hidden />}
          />
        </Grid>
      </Grid>
    </Stack>
  );
};
