import type { TableHeadCellProps } from 'src/components/table';
import type { MappedSearchUserEvents } from 'src/domains/user/mappers/search-user-events.mapper';

import { type FC } from 'react';

import { Paper, Table, TableBody } from '@mui/material';

import { useParams } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';
import { useSearchUserEvents } from 'src/domains/user/hooks/useSearchUserEvents';

import { Scrollbar } from 'src/components/scrollbar';
import { useTable, TableHeadCustom, TablePaginationCustom } from 'src/components/table';

import { useAuthContext } from 'src/auth/context/use-auth-context';

import { EventsTableRow } from './events-table-row';

const MOCK_DATA: {
  items: MappedSearchUserEvents[];
  total: number;
  page: number;
  page_size: number;
} = {
  items: [
    {
      id: '1',
      event: 'event',
      title: 'title',
      eventReason: 'eventReason',
      assessResult: 'assessResult',
      createdByAdmin: 'createdByAdmin',
      description: 'description',
      createdAt: 'createdAt',
    },
    {
      id: '2',
      event: 'event2',
      title: 'title2',
      eventReason: 'eventReason2',
      assessResult: 'assessResult2',
      createdByAdmin: 'createdByAdmin2',
      description: 'description2',
      createdAt: 'createdAt2',
    },
  ],
  page: 1,
  page_size: 5,
  total: 6,
};

export const Events: FC = () => {
  const { t } = useTranslate('common');

  const { id: userId } = useParams();

  const table = useTable();

  const { user } = useAuthContext();

  const { data } = useSearchUserEvents(userId!, table, {
    query: {
      enabled: Boolean(userId),
    },
  });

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
            rowCount={MOCK_DATA.items.length}
            numSelected={table.selected.length}
            onSort={table.onSort}
          />

          <TableBody>
            {MOCK_DATA.items.map((row, index) => (
              <EventsTableRow
                rowNumber={table.page * table.rowsPerPage + index + 1}
                key={row.id}
                row={row}
                adminUserName={user?.name}
              />
            ))}
          </TableBody>
        </Table>
      </Scrollbar>
      <TablePaginationCustom
        page={table.page}
        count={MOCK_DATA.items.length}
        rowsPerPage={table.rowsPerPage}
        onPageChange={table.onChangePage}
        onRowsPerPageChange={table.onChangeRowsPerPage}
      />
    </Paper>
  );
};
