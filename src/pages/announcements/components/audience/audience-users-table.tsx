import type { FC } from 'react';

import { useState } from 'react';

import { Link, Table, TableRow, TableBody, TableCell, TableHead, Typography } from '@mui/material';

import { paths } from '@/routes/paths';
import { RouterLink } from '@/routes/components';

import { useTranslate } from '@/locales';
import { fTehranDateTime } from '@/domains/announcements/utils/tehran-time';
import { useAudienceUsers } from '@/domains/announcements/hooks/useAnnouncementAudience';

import { TableNoData, TableSkeleton, TablePaginationCustom } from '@/components/table';

// ----------------------------------------------------------------------

const PAGE_SIZE = 10;

/** The users in the stored audience (AN-11), one page at a time. */
export const AudienceUsersTable: FC<{ announcementId: string }> = ({ announcementId }) => {
  const { t } = useTranslate('common');
  const [page, setPage] = useState(0);
  const { data, isFetching } = useAudienceUsers(announcementId, {
    page: page + 1,
    page_size: PAGE_SIZE,
  });
  const items = data?.items ?? [];

  return (
    <>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>{t('announcement.audience.user')}</TableCell>
            <TableCell>{t('announcement.audience.added-at')}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {isFetching && !data ? (
            <TableSkeleton rowCount={3} cellCount={2} />
          ) : (
            <>
              {items.map((user) => (
                <TableRow key={user.user_uuid} hover>
                  <TableCell>
                    <Link
                      component={RouterLink}
                      href={paths.users.details.replace(':id', user.user_uuid)}
                      dir="ltr"
                      className="ss02"
                      sx={{ typography: 'body2' }}
                    >
                      {user.user_uuid}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" className="ss02">
                      {fTehranDateTime(user.created_at)}
                    </Typography>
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
