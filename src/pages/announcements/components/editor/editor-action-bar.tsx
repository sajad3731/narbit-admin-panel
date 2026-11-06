import type { FC } from 'react';
import type { AnnouncementDetailDTO } from '@/domains/announcements/api/types';

import { useRef, useState, useEffect } from 'react';
import { Ban, Eye, Info, Save, Send, CircleCheck, CircleDot } from 'lucide-react';

import { Box, Paper, Stack, Button, Tooltip, Typography } from '@mui/material';

import { useTranslate } from '@/locales';
// TODO(announcements-perm): uncomment before push
// import { PERM } from '@/auth/permissions.generated';
import {
  getPublishBlocker,
  PUBLISHABLE_STATUSES,
} from '@/domains/announcements/utils/publish-gate';

import { TChip } from '@/components/translated-chip';
import { ConfirmDialog } from '@/components/confirm-dialog';

import { Can } from '@/auth/guard';

import { useHasUnsavedChanges } from './use-unsaved';
import { AnnouncementStatusChipMapper } from '../../constants';

// ----------------------------------------------------------------------

/** Buttons share the row on phones and keep their own width from sm up. */
const GROW = { flex: { xs: '1 1 0', sm: '0 0 auto' }, whiteSpace: 'nowrap' } as const;

type Props = {
  detail: AnnouncementDetailDTO | undefined;
  saving: boolean;
  statusPending: boolean;
  onStatus: (kind: 'publish' | 'deactivate') => Promise<void>;
  onPreview: () => void;
  /**
   * `rail`: a card at the top of the desktop side rail, buttons stacked.
   * `bar`: a sticky footer for narrower screens.
   */
  layout: 'rail' | 'bar';
};

/**
 * Save, and — for a stored announcement — publish or deactivate. Publish stays
 * disabled, with the reason shown, until the stored announcement could
 * actually go live. Ctrl/⌘+S saves from anywhere on the page.
 */
export const EditorActionBar: FC<Props> = ({
  detail,
  saving,
  statusPending,
  onStatus,
  onPreview,
  layout,
}) => {
  const { t } = useTranslate('common');
  const unsaved = useHasUnsavedChanges(detail);
  const [confirm, setConfirm] = useState<'publish' | 'deactivate' | null>(null);
  const saveRef = useRef<HTMLButtonElement | null>(null);

  const blocker = detail
    ? getPublishBlocker({
        status: detail.status_type,
        audienceType: detail.audience_type,
        audienceStatus: detail.audience_status_type ?? null,
        audienceResolvedAt: detail.audience_resolved_at ?? null,
        audienceCount: detail.audience_count ?? null,
        hasUnsavedChanges: unsaved,
      })
    : null;
  const canPublish = !!detail && PUBLISHABLE_STATUSES.includes(detail.status_type);
  const blockerText =
    blocker && blocker !== 'not-publishable-status'
      ? t(`announcement.publish-blocker.${blocker}`)
      : null;
  const saveDisabled = !!detail && !unsaved;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        if (saveRef.current && !saveRef.current.disabled) saveRef.current.click();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const saveState = (
    <Stack
      direction="row"
      spacing={0.75}
      sx={{ alignItems: 'center', color: unsaved ? 'warning.main' : 'success.main' }}
      aria-live="polite"
    >
      {unsaved ? <CircleDot size={14} aria-hidden /> : <CircleCheck size={14} aria-hidden />}
      <Typography variant="caption" sx={{ color: 'inherit', fontWeight: 600 }}>
        {unsaved ? t('announcement.unsaved') : t('announcement.all-saved')}
      </Typography>
    </Stack>
  );

  const saveButton = (fullWidth: boolean) => (
    <Can /* TODO(announcements-perm): uncomment before push — perm={detail ? PERM.contentUpdateAnnouncement : PERM.contentCreateAnnouncement} */
    >
      <Tooltip title={t('announcement.save-shortcut')}>
        <span style={fullWidth ? { display: 'block' } : { display: 'flex', flex: 'inherit' }}>
          <Button
            ref={saveRef}
            type="submit"
            variant="contained"
            size={fullWidth ? 'large' : 'medium'}
            fullWidth
            startIcon={<Save size={16} />}
            loading={saving}
            disabled={saveDisabled}
          >
            {detail ? t('announcement.save') : t('announcement.create-draft')}
          </Button>
        </span>
      </Tooltip>
    </Can>
  );

  const publishButton = (fullWidth: boolean) =>
    canPublish && (
      <Can /* TODO(announcements-perm): uncomment before push — perm={PERM.contentPublishAnnouncement} */
      >
        <Tooltip title={layout === 'bar' ? (blockerText ?? '') : ''}>
          <Box
            component="span"
            sx={fullWidth ? { display: 'block' } : { display: 'flex', ...GROW }}
          >
            <Button
              fullWidth
              size={fullWidth ? 'large' : 'medium'}
              variant={fullWidth ? 'soft' : 'outlined'}
              color="success"
              startIcon={<Send size={16} />}
              disabled={!!blocker || saving}
              loading={statusPending}
              onClick={() => setConfirm('publish')}
            >
              {t('announcement.actions.publish')}
            </Button>
          </Box>
        </Tooltip>
      </Can>
    );

  const deactivateButton = (fullWidth: boolean) =>
    detail?.status_type === 'ACTIVE' && (
      <Can /* TODO(announcements-perm): uncomment before push — perm={PERM.contentDeactivateAnnouncement} */
      >
        <Button
          fullWidth={fullWidth}
          size={fullWidth ? 'large' : 'medium'}
          variant={fullWidth ? 'soft' : 'outlined'}
          color="warning"
          startIcon={<Ban size={16} />}
          loading={statusPending}
          onClick={() => setConfirm('deactivate')}
          sx={fullWidth ? undefined : GROW}
        >
          {t('announcement.actions.deactivate')}
        </Button>
      </Can>
    );

  const confirmDialog = (
    <ConfirmDialog
      open={!!confirm}
      title={confirm ? t(`announcement.confirm.${confirm}.title`) : ''}
      content={
        confirm
          ? t(`announcement.confirm.${confirm}.content`, {
              title:
                detail?.title || t(`announcement.type.${detail?.announcement_type ?? 'ALERT'}`),
            })
          : null
      }
      action={
        <Button
          variant="contained"
          color={confirm === 'publish' ? 'success' : 'warning'}
          loading={statusPending}
          onClick={async () => {
            if (confirm) await onStatus(confirm);
            setConfirm(null);
          }}
        >
          {confirm ? t(`announcement.actions.${confirm}`) : ''}
        </Button>
      }
      onClose={() => setConfirm(null)}
    />
  );

  // ---------------------------------------------------------------- rail

  if (layout === 'rail') {
    return (
      <Paper variant="outlined" sx={{ p: 2.5 }}>
        <Stack
          direction="row"
          spacing={1.5}
          sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 2 }}
        >
          {detail ? (
            <TChip {...AnnouncementStatusChipMapper[detail.status_type]} variant="soft" />
          ) : (
            <TChip label="announcement.status.NEW" variant="soft" />
          )}
          {saveState}
        </Stack>

        <Stack spacing={1.25}>
          {saveButton(true)}
          {publishButton(true)}
          {deactivateButton(true)}
        </Stack>

        {canPublish && blockerText && (
          <Stack
            direction="row"
            spacing={1}
            role="status"
            sx={{ mt: 1.5, color: 'text.secondary', alignItems: 'flex-start' }}
          >
            <Box sx={{ display: 'flex', mt: '2px', flexShrink: 0 }}>
              <Info size={14} aria-hidden />
            </Box>
            <Typography variant="caption">{blockerText}</Typography>
          </Stack>
        )}
        {!detail && (
          <Typography variant="caption" sx={{ display: 'block', mt: 1.5, color: 'text.secondary' }}>
            {t('announcement.draft-hint')}
          </Typography>
        )}
        {confirmDialog}
      </Paper>
    );
  }

  // ---------------------------------------------------------------- bar

  return (
    <Paper
      elevation={8}
      sx={{
        position: 'sticky',
        bottom: 16,
        zIndex: (theme) => theme.zIndex.appBar - 1,
        mt: 3,
        px: 2.5,
        py: 1.5,
      }}
    >
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5 }}>
        <Stack sx={{ flex: { xs: '1 1 100%', sm: '1 1 auto' }, minWidth: 0 }}>
          {saveState}
          {canPublish && blockerText && (
            <Typography variant="caption" sx={{ color: 'text.secondary' }} role="status">
              {blockerText}
            </Typography>
          )}
        </Stack>

        <Button
          variant="outlined"
          color="inherit"
          aria-label={t('announcement.preview.expand')}
          onClick={onPreview}
          sx={{ minWidth: 48, flexShrink: 0 }}
        >
          <Eye size={16} />
          <Box
            component="span"
            sx={{ display: { xs: 'none', sm: 'inline' }, marginInlineStart: 1 }}
          >
            {t('announcement.preview.expand')}
          </Box>
        </Button>

        {publishButton(false)}
        {deactivateButton(false)}
        <Box sx={GROW}>{saveButton(false)}</Box>
      </Box>
      {confirmDialog}
    </Paper>
  );
};
