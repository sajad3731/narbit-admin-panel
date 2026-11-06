import type { FC, ReactNode } from 'react';
import type { AnnouncementDetailDTO } from '@/domains/announcements/api/types';

import { toast } from 'sonner';
import { useState } from 'react';
import { RefreshCw } from 'lucide-react';

import { Box, Tab, Tabs, Alert, Paper, Stack, Button, Tooltip, Typography } from '@mui/material';

import { useTranslate } from '@/locales';
import { fRelativeTime, fTehranDateTime } from '@/domains/announcements/utils/tehran-time';
// TODO(announcements-perm): uncomment before push
// import { PERM } from '@/auth/permissions.generated';
import { isAudienceResolving } from '@/domains/announcements/hooks/useAnnouncement';
import { useResolveAudience } from '@/domains/announcements/hooks/useAnnouncementAudience';

import { TChip } from '@/components/translated-chip';

import { Can } from '@/auth/guard';

import { AudienceStatusChipMapper } from '../../constants';
import { paddedTableSx } from './audience-card';
import { AudienceRunsTable } from './audience-runs-table';
import { AudienceUsersTable } from './audience-users-table';

// ----------------------------------------------------------------------

type Props = {
  detail: AnnouncementDetailDTO;
  /** The form's rule differs from the stored one — resolving would use the old rule. */
  hasUnsavedRule: boolean;
};

/**
 * The stored audience snapshot of a RULE announcement: status (polled while
 * PENDING/RUNNING), count, when it was taken, and the button that refreshes it.
 */
export const AudienceStatusPanel: FC<Props> = ({ detail, hasUnsavedRule }) => {
  const { t, currentLang } = useTranslate('common');
  const { t: tMessages } = useTranslate('messages');
  const resolve = useResolveAudience();

  const status = detail.audience_status_type;
  const resolving = isAudienceResolving(detail);

  let blockedReason: string | null = null;
  if (hasUnsavedRule) blockedReason = t('announcement.audience.save-first');
  else if (resolving) blockedReason = t('announcement.audience.resolving');

  // One notice at a time, most urgent first.
  const notice: { severity: 'info' | 'warning' | 'error'; text: string } | null = hasUnsavedRule
    ? { severity: 'info', text: t('announcement.audience.unsaved-rule') }
    : status === 'FAILED'
      ? { severity: 'error', text: t('announcement.audience.failed') }
      : resolving
        ? { severity: 'info', text: t('announcement.audience.resolving-help') }
        : status === 'STALE'
          ? { severity: 'warning', text: t('announcement.audience.stale') }
          : !status && !detail.audience_resolved_at
            ? { severity: 'warning', text: t('announcement.audience.never-resolved-help') }
            : null;

  const [tab, setTab] = useState<'runs' | 'users'>('runs');

  const onResolve = async () => {
    try {
      await resolve.mutateAsync({ id: detail.announcement_uuid });
      toast.success(tMessages('announcement.resolve-started'));
    } catch {
      // interceptor toasts
    }
  };

  return (
    <Paper variant="outlined" sx={{ overflow: 'hidden' }} aria-live="polite">
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        sx={{ p: 2.5, alignItems: { md: 'center' } }}
      >
        <Box
          sx={{
            flex: 1,
            display: 'grid',
            gap: 2.5,
            gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(3, max-content)' },
            columnGap: { sm: 5 },
          }}
        >
          <Stat label={t('announcement.audience.snapshot')}>
            <Typography
              variant="h5"
              component="span"
              className="ss02"
              sx={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {t('announcement.audience.count', { count: detail.audience_count ?? 0 })}
            </Typography>
          </Stat>
          <Stat label={t('status')}>
            {status ? (
              <TChip {...AudienceStatusChipMapper[status]} size="small" variant="soft" />
            ) : (
              <TChip label="announcement.audience.never-resolved" size="small" variant="soft" />
            )}
          </Stat>
          <Stat label={t('announcement.audience.resolved-label')}>
            <Typography variant="body2" className="ss02">
              {detail.audience_resolved_at
                ? fTehranDateTime(detail.audience_resolved_at)
                : t('announcement.audience.never-resolved')}
            </Typography>
            {detail.audience_resolved_at && (
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {fRelativeTime(detail.audience_resolved_at, currentLang.adapterLocale ?? 'fa')}
              </Typography>
            )}
          </Stat>
        </Box>
        <Can /* TODO(announcements-perm): uncomment before push — perm={PERM.contentResolveAnnouncementAudience} */
        >
          <Tooltip title={blockedReason ?? ''}>
            <span>
              <Button
                variant="contained"
                startIcon={<RefreshCw size={16} />}
                loading={resolve.isPending || resolving}
                loadingPosition="start"
                disabled={!!blockedReason}
                onClick={onResolve}
              >
                {t('announcement.audience.update')}
              </Button>
            </span>
          </Tooltip>
        </Can>
      </Stack>

      <Typography
        variant="caption"
        component="p"
        sx={{ px: 2.5, pb: 2, mt: -1, color: 'text.secondary' }}
      >
        {t('announcement.audience.auto-refresh-help')}
      </Typography>

      {notice && (
        <Box sx={{ px: 2.5, pb: 2.5 }}>
          <Alert severity={notice.severity}>{notice.text}</Alert>
        </Box>
      )}

      <Tabs
        value={tab}
        onChange={(_, next: 'runs' | 'users') => setTab(next)}
        sx={{ px: 2.5, borderTop: 1, borderBottom: 1, borderColor: 'divider' }}
      >
        <Tab value="runs" label={t('announcement.runs.title')} />
        <Tab value="users" label={t('announcement.audience.users')} />
      </Tabs>

      <Box sx={paddedTableSx} role="tabpanel">
        {tab === 'runs' ? (
          <Can /* TODO(announcements-perm): uncomment before push — perm={PERM.contentSearchAnnouncementAudienceRuns} */
          >
            <AudienceRunsTable announcementId={detail.announcement_uuid} resolving={resolving} />
          </Can>
        ) : (
          <Can /* TODO(announcements-perm): uncomment before push — perm={PERM.contentSearchAnnouncementAudienceUsers} */
          >
            <AudienceUsersTable announcementId={detail.announcement_uuid} />
          </Can>
        )}
      </Box>
    </Paper>
  );
};

const Stat: FC<{ label: string; children: ReactNode }> = ({ label, children }) => (
  <Stack spacing={0.75} sx={{ minWidth: 0, alignItems: 'flex-start' }}>
    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
      {label}
    </Typography>
    {children}
  </Stack>
);
