import type { TableHeadCellProps } from 'src/components/table';
import type { MappedUserOtcTrades } from 'src/domains/otc/mappers/user-otc-trades.mapper';

import { type FC } from 'react';

import { Paper, Stack, Table, TableBody, Typography } from '@mui/material';

import { useParams } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';
import { useUserOtcTrades } from 'src/domains/otc/hooks/useUserOtcTrades';

import { Scrollbar } from 'src/components/scrollbar';
import { useTable, TableHeadCustom, TablePaginationCustom } from 'src/components/table';

import { WalletTableRow } from './wallet-table-row';

const MOCK_DATA: {
  items: MappedUserOtcTrades[];
  total: number;
  page: number;
  page_size: number;
} = {
  items: [
    {
      id: '1',
      paymentCurrency: '142534',
      paymentAmount: '2536346',
      receivedCurrency: '3456346',
      receivedAmount: '68678',
      transactionType: 'BUY',
      unitPrice: '1234124',
      status: 'COMPLETED',
      date: 'date',
    },
    {
      id: '2',
      paymentCurrency: '1568676',
      paymentAmount: '535874',
      receivedCurrency: '83469',
      receivedAmount: '8944623',
      transactionType: 'BUY',
      unitPrice: '234234',
      status: 'COMPLETED',
      date: 'date2',
    },
  ],
  page: 1,
  page_size: 5,
  total: 6,
};

export const Wallet: FC = () => {
  const { t } = useTranslate('common');

  const { id: userId } = useParams();

  const table = useTable();

  const { data } = useUserOtcTrades(
    {
      user_uuid: userId,
      page: table.page,
      page_size: table.rowsPerPage,
      sort_column: table.orderBy,
      sort_order: table.order,
    },
    {
      query: {
        enabled: Boolean(userId),
      },
    }
  );

  const TABLE_HEAD: TableHeadCellProps<keyof MappedUserOtcTrades | ''>[] = [
    { label: t('row'), id: 'id' },
    { label: t('payment-currency'), id: 'paymentCurrency' },
    { label: t('payment-amount'), id: 'paymentAmount' },
    { label: t('received-currency'), id: 'receivedCurrency' },
  ];

  return (
    <Paper
      // TODO: need to apply "ss02" class dynamically due to cover font family changes
      className="ss02"
    >
      <Stack direction="row" alignItems="center" justifyContent="start" sx={{ p: 2 }}>
        <Stack direction="column" gap={0.5}>
          <Typography variant="caption">مجموع دارایی‌ها</Typography>
          <Typography variant="h5"> 555,444,5 تتر</Typography>
          <Typography variant="caption">= 75,987,698,759,876 تومان</Typography>
        </Stack>
      </Stack>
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
              <WalletTableRow
                rowNumber={table.page * table.rowsPerPage + index + 1}
                key={row.id}
                row={row}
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
