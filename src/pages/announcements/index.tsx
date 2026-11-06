import type { FC } from 'react';
import type { TableHeadCellProps } from '@/components/table';

import { useState } from 'react';
import { useWatch } from 'react-hook-form';
import { BookOpen, CirclePlus } from 'lucide-react';

import {
  Paper,
  Stack,
  Table,
  Button,
  TableRow,
  TableBody,
  TableCell,
  Typography,
} from '@mui/material';

import { paths } from '@/routes/paths';
import { RouterLink } from '@/routes/components';

import { hasActiveFormFilters } from '@/utils/params';

// TODO(announcements-perm): uncomment before push
// import { PERM } from '@/auth/permissions.generated';

import { Scrollbar } from '@/components/scrollbar';
import { EmptyContent } from '@/components/empty-content';
import { Form } from '@/components/hook-form/form-provider';
import { ConfirmDialog } from '@/components/confirm-dialog';
import {
  TableNoData,
  TableSkeleton,
  TableHeadCustom,
  TablePaginationCustom,
} from '@/components/table';

import { Can } from '@/auth/guard';

import { filtersDefaultValues } from './schema';
import { SearchForm } from './components/table/search-form';
import { AnnouncementTableRow } from './components/table/table-row';
import { useAnnouncementsPage } from './use-announcements-page';
import { RowPreviewDialog } from './components/table/row-preview-dialog';
import { useAnnouncementGuide } from './components/guide/use-announcement-guide';
import { AnnouncementGuideDialog } from './components/guide/announcement-guide-dialog';

// ----------------------------------------------------------------------

const COMMAND_COLOR = { publish: 'success', deactivate: 'warning', delete: 'error' } as const;

/** Targeted alerts and modals shown in the user panel and the app WebView. */
const AnnouncementsPage: FC = () => {
  const {
    t,
    methods,
    table,
    isFetching,
    rows,
    total,
    pending,
    requestCommand,
    closePending,
    confirmPending,
    pendingLoading,
  } = useAnnouncementsPage();
  const guide = useAnnouncementGuide({ autoOpen: true });
  const [previewId, setPreviewId] = useState<string | null>(null);

  const filters = useWatch({ control: methods.control });
  const filtered = hasActiveFormFilters(filters, filtersDefaultValues);
  const isEmpty = !isFetching && !rows.length && !filtered && table.page === 0;

  // Sortable columns carry an `id`; the mapper turns it into the API's sort_field.
  const TABLE_HEAD: TableHeadCellProps<string>[] = [
    { label: t('row'), width: 56 },
    { label: t('announcement.title-single') },
    { label: t('status') },
    { label: t('announcement.fields.audience') },
    { label: t('announcement.fields.schedule') },
    { label: t('announcement.fields.priority'), id: 'priority' },
    { label: t('announcement.fields.updated') },
    { label: t('action'), align: 'center' },
  ];

  const createButton = (
    <Can /* TODO(announcements-perm): uncomment before push — perm={PERM.contentCreateAnnouncement} */
    >
      <Button
        component={RouterLink}
        href={paths.announcements.create}
        variant="contained"
        startIcon={<CirclePlus size={18} />}
      >
        {t('announcement.create')}
      </Button>
    </Can>
  );

  return (
    <Stack direction="column" sx={{ rowGap: 3, my: 3 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ alignItems: { sm: 'flex-end' }, justifyContent: 'space-between' }}
      >
        <Stack spacing={0.5} sx={{ maxWidth: 720 }}>
          <Typography variant="h4">{t('announcement.title')}</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('announcement.subtitle')}
          </Typography>
        </Stack>
        <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
          <Button
            variant="outlined"
            color="inherit"
            startIcon={<BookOpen size={18} />}
            onClick={guide.show}
          >
            {t('announcement.guide.open')}
          </Button>
          {createButton}
        </Stack>
      </Stack>

      <Paper>
        <Form methods={methods}>
          <SearchForm />
        </Form>
        <Scrollbar>
          <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 1180 }}>
            <TableHeadCustom
              order={table.order}
              orderBy={table.orderBy}
              headCells={TABLE_HEAD}
              onSort={table.onSort}
            />
            <TableBody>
              {isFetching ? (
                <TableSkeleton rowCount={table.rowsPerPage} cellCount={TABLE_HEAD.length} />
              ) : isEmpty ? (
                <TableRow>
                  <TableCell colSpan={TABLE_HEAD.length}>
                    <EmptyContent
                      filled
                      title={t('announcement.empty.title')}
                      description={t('announcement.empty.description')}
                      action={
                        <Stack direction="row" spacing={1} sx={{ mt: 3 }}>
                          <Button
                            variant="outlined"
                            color="inherit"
                            startIcon={<BookOpen size={18} />}
                            onClick={guide.show}
                          >
                            {t('announcement.guide.open')}
                          </Button>
                          {createButton}
                        </Stack>
                      }
                      sx={{ py: 10 }}
                    />
                  </TableCell>
                </TableRow>
              ) : (
                <>
                  {rows.map((row, index) => (
                    <AnnouncementTableRow
                      key={row.id}
                      row={row}
                      rowNumber={table.page * table.rowsPerPage + index + 1}
                      onPreview={() => setPreviewId(row.id)}
                      onCommand={(command) => requestCommand(command, row)}
                    />
                  ))}
                  <TableNoData notFound={!rows.length} />
                </>
              )}
            </TableBody>
          </Table>
        </Scrollbar>
        <TablePaginationCustom
          page={table.page}
          count={total}
          rowsPerPage={table.rowsPerPage}
          rowsPerPageOptions={[10, 25, 50, 100]}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Paper>

      <ConfirmDialog
        open={!!pending}
        title={pending ? t(`announcement.confirm.${pending.command}.title`) : ''}
        content={
          pending
            ? t(`announcement.confirm.${pending.command}.content`, {
                title: pending.row.title || t(`announcement.type.${pending.row.type}`),
              })
            : null
        }
        action={
          <Button
            variant="contained"
            color={pending ? COMMAND_COLOR[pending.command] : 'primary'}
            loading={pendingLoading}
            onClick={confirmPending}
          >
            {pending ? t(`announcement.actions.${pending.command}`) : ''}
          </Button>
        }
        onClose={closePending}
      />

      <RowPreviewDialog id={previewId} onClose={() => setPreviewId(null)} />
      <AnnouncementGuideDialog open={guide.open} onClose={guide.close} />
    </Stack>
  );
};

export default AnnouncementsPage;
