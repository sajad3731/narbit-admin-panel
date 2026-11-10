import type { TableHeadCellProps } from '@/components/table';
import type {
  MappedSearchNotificationConfigs,
  MappedSearchNotificationConfigsInput,
} from '@/domains/notification-configs/mappers/search-notification-configs.mapper';

import { zodResolver } from '@hookform/resolvers/zod';
import { type FC, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Paper, Stack, Table, TableBody, Typography } from '@mui/material';

import { useSearchNotificationConfigs } from '@/domains/notification-configs/hooks/useSearchNotificationConfigs';
import { useTranslate } from '@/locales';

import { Form } from '@/components/hook-form/form-provider';
import { Scrollbar } from '@/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from '@/components/table';

import { useTableSearchParams } from '@/hooks/use-table-search-params';
import { NotificationConfigsModal } from './components/modal';
import { SearchNotificationConfigsTableRow } from './components/table/notification-configs-table-row';
import { defaultValues, type FormValues, getFormSchema } from './components/table/schema';
import { SearchForm } from './components/table/search-form';

// ------------------------------------------------------------ //

const Notifications: FC = () => {
  // =============== STATES =============== //
  const [selectedModal, setSelectedModal] = useState<MappedSearchNotificationConfigs | null>(null);

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const table = useTable({
    defaultOrderBy: 'createdAt',
    defaultOrder: 'desc',
    defaultRowsPerPage: 10,
  });

  // =============== TABLE DATA =============== //
  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t) as any),
    defaultValues,
    mode: 'onSubmit',
  });

  // ── Params ───────────────────────────────────────────────────────────────
  const params = useTableSearchParams<MappedSearchNotificationConfigsInput, FormValues>({
    control: methods.control,
    filterFields: ['type', 'status'],
    table,
  });

  const { data, isFetching } = useSearchNotificationConfigs(params);
  const rows = data?.rows ?? [];

  const TABLE_HEAD: TableHeadCellProps<keyof MappedSearchNotificationConfigs>[] = [
    { label: t('row') },
    { label: t('notification-type') },
    { label: t('notification-type-en') },
    { label: t('category') },
    { label: t('severity'), align: 'center' },
    { label: t('display'), align: 'center' },
    { label: t('email'), align: 'center' },
    { label: t('sms'), align: 'center' },
    { label: t('app-push'), align: 'center' },
    { label: t('web-push'), align: 'center' },
    { label: t('mattermost'), align: 'center' },
    { label: t('telegram'), align: 'center' },
  ];

  return (
    <Stack
      direction="column"
      sx={{
        width: '100%',
        rowGap: 3,
        my: 3,
      }}
    >
      <Stack
        direction="row"
        sx={{
          width: '100%',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Typography variant="h4">{t('notifications')}</Typography>
      </Stack>
      <Paper className="ss02">
        <Form methods={methods}>
          <SearchForm />
        </Form>

        <Scrollbar>
          <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 960 }}>
            <TableHeadCustom
              order={table.order}
              orderBy={table.orderBy}
              headCells={TABLE_HEAD}
              rowCount={rows.length}
              numSelected={table.selected.length}
              onSort={table.onSort}
            />
            <TableBody>
              {isFetching ? (
                <TableSkeleton rowCount={table.rowsPerPage} cellCount={TABLE_HEAD.length} />
              ) : (
                <>
                  {rows.map((row, index) => (
                    <SearchNotificationConfigsTableRow
                      key={row.id}
                      row={row}
                      rowNumber={table.page * table.rowsPerPage + index + 1}
                      onRowAction={() => {
                        setSelectedModal(row);
                      }}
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
          count={data?.total || 0}
          rowsPerPage={table.rowsPerPage}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Paper>
      <NotificationConfigsModal
        open={Boolean(selectedModal)}
        onClose={() => {
          setSelectedModal(null);
        }}
        notificationConfigId={selectedModal?.id}
      />
    </Stack>
  );
};

export default Notifications;
