import type { FC } from 'react';
import type { RowCommand } from '../../use-announcements-page';
import type { MappedAnnouncementRow } from '@/domains/announcements/mappers/search-announcements.mapper';

import { Ban, Eye, Send, Pencil, Trash2, PanelTop, AppWindow } from 'lucide-react';

import {
  Box,
  Link,
  Stack,
  Tooltip,
  TableRow,
  TableCell,
  IconButton,
  Typography,
} from '@mui/material';

import { paths } from '@/routes/paths';
import { RouterLink } from '@/routes/components';

import { useTranslate } from '@/locales';
// TODO(announcements-perm): uncomment before push
// import { PERM } from '@/auth/permissions.generated';
import { getPublishBlocker } from '@/domains/announcements/utils/publish-gate';
import { fTehranDateTime } from '@/domains/announcements/utils/tehran-time';

import { TChip } from '@/components/translated-chip';

import { Can } from '@/auth/guard';

import { clientTone } from '../client-preview/client-tokens';
import { useAdminScheme } from '../client-preview/use-preview-content';
import {
  catalogLabel,
  AudienceStatusChipMapper,
  AnnouncementStatusChipMapper,
} from '../../constants';

// ----------------------------------------------------------------------

type Props = {
  rowNumber: number;
  row: MappedAnnouncementRow;
  onPreview: () => void;
  onCommand: (command: RowCommand) => void;
};

const TYPE_ICON = { ALERT: PanelTop, MODAL: AppWindow } as const;

export const AnnouncementTableRow: FC<Props> = ({ rowNumber, row, onPreview, onCommand }) => {
  const { t } = useTranslate('common');
  const scheme = useAdminScheme();

  const publishBlocker = getPublishBlocker({
    status: row.status,
    audienceType: row.audienceType,
    audienceStatus: row.audienceStatus,
    audienceResolvedAt: row.audienceResolvedAt,
    audienceCount: row.audienceCount,
  });
  const canPublish = row.status === 'DRAFT' || row.status === 'INACTIVE';

  const starts = fTehranDateTime(row.startsAt);
  const expires = fTehranDateTime(row.expiresAt);
  const editHref = paths.announcements.edit.replace(':id', row.id);
  const tone = clientTone(scheme, row.variant);
  const TypeIcon = TYPE_ICON[row.type];
  const name =
    row.title || t(`announcement.untitled`, { type: t(`announcement.type.${row.type}`) });

  return (
    <TableRow hover>
      <TableCell className="ss02" sx={{ color: 'text.secondary' }}>
        {rowNumber}
      </TableCell>

      <TableCell sx={{ minWidth: 280, maxWidth: 380 }}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', minWidth: 0 }}>
          <Tooltip title={catalogLabel(t, 'variant', row.variant)}>
            <Box
              sx={{
                width: 40,
                height: 40,
                flexShrink: 0,
                borderRadius: 1,
                display: 'grid',
                placeItems: 'center',
                bgcolor: tone.bg,
                color: tone.icon,
                border: `1px solid ${tone.border}`,
              }}
            >
              <TypeIcon size={20} aria-hidden />
            </Box>
          </Tooltip>
          <Stack sx={{ minWidth: 0 }}>
            <Link
              component={RouterLink}
              href={editHref}
              variant="subtitle2"
              color="inherit"
              underline="hover"
              noWrap
              title={name}
              sx={{ color: row.title ? 'text.primary' : 'text.secondary' }}
            >
              {name}
            </Link>
            <Typography variant="caption" noWrap sx={{ color: 'text.secondary' }}>
              {t(`announcement.type.${row.type}`)} · {catalogLabel(t, 'variant', row.variant)} ·{' '}
              {t(`announcement.route-scope.${row.routeScope}`)}
            </Typography>
          </Stack>
        </Stack>
      </TableCell>

      <TableCell>
        <TChip {...AnnouncementStatusChipMapper[row.status]} size="small" variant="soft" />
      </TableCell>

      <TableCell>
        <Stack spacing={0.5} sx={{ alignItems: 'flex-start' }}>
          <Typography variant="body2">
            {t(`announcement.audience-type.${row.audienceType}`)}
          </Typography>
          {row.audienceType !== 'ALL' && (
            <>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <Typography
                  variant="caption"
                  className="ss02"
                  sx={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {t('announcement.audience.count', { count: row.audienceCount ?? 0 })}
                </Typography>
                {row.audienceStatus && (
                  <TChip
                    {...AudienceStatusChipMapper[row.audienceStatus]}
                    size="small"
                    variant="soft"
                  />
                )}
              </Stack>
              <Typography variant="caption" sx={{ color: 'text.secondary' }} className="ss02">
                {row.audienceResolvedAt
                  ? t('announcement.audience.resolved-at', {
                      date: fTehranDateTime(row.audienceResolvedAt),
                    })
                  : t('announcement.audience.never-resolved')}
              </Typography>
            </>
          )}
        </Stack>
      </TableCell>

      <TableCell className="ss02">
        {starts || expires ? (
          <Stack spacing={0.25}>
            <Typography variant="caption">
              {t('announcement.schedule.from', { date: starts ?? '—' })}
            </Typography>
            <Typography variant="caption">
              {t('announcement.schedule.to', { date: expires ?? '—' })}
            </Typography>
          </Stack>
        ) : (
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {t('announcement.schedule.always')}
          </Typography>
        )}
      </TableCell>

      <TableCell className="ss02" sx={{ fontVariantNumeric: 'tabular-nums' }}>
        {row.priority}
      </TableCell>

      <TableCell className="ss02">
        <Stack spacing={0.25}>
          <Typography variant="body2">{fTehranDateTime(row.updatedAt)}</Typography>
          {(row.updatedBy || row.createdBy) && (
            <Typography variant="caption" noWrap sx={{ color: 'text.secondary', maxWidth: 160 }}>
              {t('announcement.by', { name: row.updatedBy || row.createdBy })}
            </Typography>
          )}
        </Stack>
      </TableCell>

      <TableCell align="center">
        <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'center' }}>
          <Tooltip title={t('announcement.actions.preview')}>
            <IconButton
              size="small"
              aria-label={t('announcement.actions.preview')}
              onClick={onPreview}
            >
              <Eye size={16} />
            </IconButton>
          </Tooltip>
          <Can /* TODO(announcements-perm): uncomment before push — perm={PERM.contentGetAnnouncement} */
          >
            <Tooltip title={t('announcement.actions.edit')}>
              <IconButton
                size="small"
                component={RouterLink}
                href={editHref}
                aria-label={t('announcement.actions.edit')}
              >
                <Pencil size={16} />
              </IconButton>
            </Tooltip>
          </Can>
          {canPublish && (
            <Can /* TODO(announcements-perm): uncomment before push — perm={PERM.contentPublishAnnouncement} */
            >
              <Tooltip
                title={
                  publishBlocker
                    ? t(`announcement.publish-blocker.${publishBlocker}`)
                    : t('announcement.actions.publish')
                }
              >
                {/* span: a disabled button fires no events, so the tooltip needs a host. */}
                <Box component="span">
                  <IconButton
                    size="small"
                    color="success"
                    aria-label={t('announcement.actions.publish')}
                    disabled={!!publishBlocker}
                    onClick={() => onCommand('publish')}
                  >
                    <Send size={16} />
                  </IconButton>
                </Box>
              </Tooltip>
            </Can>
          )}
          {row.status === 'ACTIVE' && (
            <Can /* TODO(announcements-perm): uncomment before push — perm={PERM.contentDeactivateAnnouncement} */
            >
              <Tooltip title={t('announcement.actions.deactivate')}>
                <IconButton
                  size="small"
                  color="warning"
                  aria-label={t('announcement.actions.deactivate')}
                  onClick={() => onCommand('deactivate')}
                >
                  <Ban size={16} />
                </IconButton>
              </Tooltip>
            </Can>
          )}
          <Can /* TODO(announcements-perm): uncomment before push — perm={PERM.contentDeleteAnnouncement} */
          >
            <Tooltip title={t('announcement.actions.delete')}>
              <IconButton
                size="small"
                color="error"
                aria-label={t('announcement.actions.delete')}
                onClick={() => onCommand('delete')}
              >
                <Trash2 size={16} />
              </IconButton>
            </Tooltip>
          </Can>
        </Stack>
      </TableCell>
    </TableRow>
  );
};
