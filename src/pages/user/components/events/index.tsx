import type { TableHeadCellProps } from 'src/components/table';
import type { MappedSearchUserEvents } from 'src/domains/user/mappers/search-user-events.mapper';

import { type FC } from 'react';

import { Paper, Table, TableBody } from '@mui/material';

import { useParams } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';
import { useSearchUserEvents } from 'src/domains/user/hooks/useSearchUserEvents';

import { Scrollbar } from 'src/components/scrollbar';
import {
  useTable,
  TableNoData,
  TableSkeleton,
  TableHeadCustom,
  TablePaginationCustom,
} from 'src/components/table';

import { useAuthContext } from 'src/auth/context/use-auth-context';

import { EventsTableRow } from './events-table-row';

export const Events: FC = () => {
  const { t } = useTranslate('common');

  const { id: userId } = useParams();

  const table = useTable();

  const { user } = useAuthContext();

  console.log('userId: ', userId);

  const { data, isPending, isFetching } = useSearchUserEvents(userId!, table, {
    query: {
      enabled: Boolean(userId),
    },
  });
  const rows = data?.rows ?? [];
  const isLoading = isPending || isFetching;

  const TABLE_HEAD: TableHeadCellProps<keyof MappedSearchUserEvents>[] = [
    { label: t('row') },
    { label: t('activities'), id: 'event' },
    { label: t('date-of-operation') },
    { label: t('documents') },
    { label: t('description'), id: 'description' },
    { label: t('by') },
  ];

  return (
    <Paper
      // TODO: need to apply "ss02" class dynamically due to cover font family changes
      className="ss02"
    >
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
            {isLoading ? (
              <TableSkeleton rowCount={table.rowsPerPage} cellCount={TABLE_HEAD.length} />
            ) : (
              <>
                {rows.map((row, index) => (
                  <EventsTableRow
                    rowNumber={table.page * table.rowsPerPage + index + 1}
                    key={row.id}
                    row={row}
                    adminUserName={user?.name}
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
  );
};
