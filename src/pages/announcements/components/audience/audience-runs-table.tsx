import type { FC } from 'react';

import type { AudienceRunDTO } from '@/domains/announcements/api/types';

import { useState } from 'react';

import {
  Chip,
  Table,
  Tooltip,
  TableRow,
  TableBody,
  TableCell,
  TableHead,
  Typography,
} from '@mui/material';

import { useTranslate } from '@/locales';
import { fTehranDateTime } from '@/domains/announcements/utils/tehran-time';
import { useAudienceRuns } from '@/domains/announcements/hooks/useAnnouncementAudience';

import { TChip } from '@/components/translated-chip';
import { TableNoData, TableSkeleton, TablePaginationCustom } from '@/components/table';

import { AudienceStatusChipMapper } from '../../constants';

// ----------------------------------------------------------------------

const PAGE_SIZE = 5;

/** Resolution history (AN-10): who asked, when, what changed, and why it failed. */
export const AudienceRunsTable: FC<{ announcementId: string; resolving: boolean }> = ({
  announcementId,
  resolving,
}) => {
  const { t } = useTranslate('common');
  const [page, setPage] = useState(0);
  const { data, isFetching } = useAudienceRuns(
    announcementId,
    { page: page + 1, page_size: PAGE_SIZE },
    resolving
  );
  const items = data?.items ?? [];

  return (
    <>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>{t('status')}</TableCell>
            <TableCell>{t('announcement.runs.trigger')}</TableCell>
            <TableCell>{t('announcement.runs.requested')}</TableCell>
            <TableCell>{t('announcement.runs.finished')}</TableCell>
            <TableCell>{t('announcement.runs.counts')}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {isFetching && !data ? (
            <TableSkeleton rowCount={2} cellCount={5} />
          ) : (
            <>
              {(items as AudienceRunDTO[]).map((run) => (
                <TableRow key={run.announcement_audience_run_uuid}>
                  <TableCell>
                    <Tooltip title={run.error_message ?? ''}>
                      <span>
                        <TChip
                          {...AudienceStatusChipMapper[run.status_type]}
                          size="small"
                          variant="soft"
                        />
                      </span>
                    </Tooltip>
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      variant="outlined"
                      label={t(`announcement.runs.trigger-type.${run.trigger_type ?? 'MANUAL'}`, {
                        defaultValue: run.trigger_type,
                      })}
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" className="ss02">
                      {fTehranDateTime(run.created_at)}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      {run.requested_by_admin ?? t('announcement.runs.system')}
                    </Typography>
                  </TableCell>
                  <TableCell className="ss02">
                    {run.finished_at ? fTehranDateTime(run.finished_at) : '-'}
                  </TableCell>
                  <TableCell className="ss02">
                    {run.status_type === 'READY'
                      ? t('announcement.runs.count-detail', {
                          matched: run.matched_count ?? 0,
                          added: run.added_count ?? 0,
                          removed: run.removed_count ?? 0,
                        })
                      : run.error_message || '-'}
                  </TableCell>
                </TableRow>
              ))}
              <TableNoData notFound={!items.length} />
            </>
          )}
        </TableBody>
      </Table>
      <TablePaginationCustom
        page={page}
        count={data?.total_count ?? 0}
        rowsPerPage={PAGE_SIZE}
        rowsPerPageOptions={[PAGE_SIZE]}
        onPageChange={(_, next) => setPage(next)}
      />
    </>
  );
};
