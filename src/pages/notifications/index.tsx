import type { TableHeadCellProps } from 'src/components/table';
import type {
  MappedSearchNotificationConfigs,
  MappedSearchNotificationConfigsInput,
} from 'src/domains/notification-configs/mappers/search-notification-configs.mapper';

import { type FC, useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Paper, Stack, Table, TableBody, Typography } from '@mui/material';

import { cleanEmptyParams } from 'src/utils/clean-empty-params';

import { useTranslate } from 'src/locales';
import { useSearchNotificationConfigs } from 'src/domains/notification-configs/hooks/useSearchNotificationConfigs';

import { Scrollbar } from 'src/components/scrollbar';
import { Form } from 'src/components/hook-form/form-provider';
import {
  useTable,
  TableNoData,
  TableSkeleton,
  TableHeadCustom,
  TablePaginationCustom,
} from 'src/components/table';

import { SearchForm } from './components/table/search-form';
import { NotificationConfigsModal } from './components/modal';
import { getFormSchema, defaultValues, type FormValues } from './components/table/schema';
import { SearchNotificationConfigsTableRow } from './components/table/notification-configs-table-row';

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

  const type = useWatch({ control: methods.control, name: 'type' });
  // const shouldPersist = useWatch({ control: methods.control, name: 'shouldPersist' });
  // const category = useWatch({ control: methods.control, name: 'category' });

  const rawParams = useMemo(
    () => ({
      page: table.page,
      rowsPerPage: table.rowsPerPage,
      order: table.order,
      orderBy: table.orderBy,
      type,
      // shouldPersist,
      // category,
    }),
    [table.page, table.rowsPerPage, table.order, table.orderBy, type]
  );

  const params: MappedSearchNotificationConfigsInput = useMemo(
    () => cleanEmptyParams(rawParams),
    [rawParams]
  );

  const { data, isFetching, refetch } = useSearchNotificationConfigs(params);
  const rows = data?.rows ?? [];

  const TABLE_HEAD: TableHeadCellProps<keyof MappedSearchNotificationConfigs>[] = [
    { label: t('row') },
    { label: t('notification-type'), id: 'type' },
    { label: t('category') },
    { label: t('display-in-panel'), id: 'shouldPersist' },
    { label: t('email'), id: 'emailId' },
    { label: t('sms') },
    { label: t('app-push'), id: 'appPushId' },
    { label: t('web-push'), id: 'webPushId' },
    { label: t('action') },
  ];

  return (
    <Stack direction="column" width="100%" rowGap={3} my={3}>
      <Stack direction="row" width="100%" justifyContent="space-between" alignItems="center">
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
