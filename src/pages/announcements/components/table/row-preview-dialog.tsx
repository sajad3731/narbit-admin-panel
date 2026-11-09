import type { FC } from 'react';

import { Box, Stack, Skeleton } from '@mui/material';

import { useAnnouncement } from '@/domains/announcements/hooks/useAnnouncement';

import { Dialog } from '@/components/dialog';

import { fromDetail } from '../client-preview/use-preview-content';
import { AnnouncementPreviewDialog } from '../client-preview/announcement-preview-dialog';

// ----------------------------------------------------------------------

type Props = { id: string | null; onClose: () => void };

/** Preview straight from the list: fetches the stored announcement, then shows it full screen. */
export const RowPreviewDialog: FC<Props> = ({ id, onClose }) => {
  const { data: detail } = useAnnouncement(id);

  if (id && !detail) {
    return (
      <Dialog open onClose={onClose} fullScreen>
        <Stack sx={{ flex: 1, p: 4, alignItems: 'center', justifyContent: 'center' }}>
          <Box sx={{ width: 'min(960px, 100%)' }}>
            <Skeleton variant="rounded" height={560} />
          </Box>
        </Stack>
      </Dialog>
    );
  }

  const firstRoute = detail?.route_scope_type === 'SPECIFIC' ? detail.routes[0] : undefined;

  return detail ? (
    <AnnouncementPreviewDialog
      open={!!id}
      onClose={onClose}
      content={fromDetail(detail)}
      path={firstRoute?.path_pattern ?? '/'}
    />
  ) : null;
};
