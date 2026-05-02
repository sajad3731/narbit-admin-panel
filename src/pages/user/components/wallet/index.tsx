import type { TableHeadCellProps } from 'src/components/table';
import type { MappedUserOtcTrades } from 'src/domains/otc/mappers/user-otc-trades.mapper';

import { type FC } from 'react';

import { Paper, Stack, Table, TableBody, Typography } from '@mui/material';

import { fThousandSeparator } from 'src/utils/format-number';

import { useTranslate } from 'src/locales';
import { useUserAccounts } from 'src/domains/accounts/hooks/useUserAccounts';

import { Scrollbar } from 'src/components/scrollbar';
import { useTable, TableHeadCustom, TablePaginationCustom } from 'src/components/table';

import { WalletTableRow } from './wallet-table-row';

// const MOCK_DATA: {
//   items: MappedUserOtcTrades[];
//   total: number;
//   page: number;
//   page_size: number;
// } = {
//   items: [
//     {
//       id: '1',
//       paymentCurrency: '142534',
//       paymentAmount: '2536346',
//       receivedCurrency: '3456346',
//       receivedAmount: '68678',
//       transactionType: 'BUY',
//       unitPrice: '1234124',
//       status: 'COMPLETED',
//       date: 'date',
//     },
//     {
//       id: '2',
//       paymentCurrency: '1568676',
//       paymentAmount: '535874',
//       receivedCurrency: '83469',
//       receivedAmount: '8944623',
//       transactionType: 'BUY',
//       unitPrice: '234234',
//       status: 'COMPLETED',
//       date: 'date2',
//     },
//   ],
//   page: 1,
//   page_size: 5,
//   total: 6,
// };

interface WalletProps {
  id?: string;
}

export const Wallet: FC<WalletProps> = ({ id }) => {
  const { t } = useTranslate('common');

  const table = useTable();

  const { data } = useUserAccounts(
    id!,
    {
      ...table,
    },
    {
      query: {
        enabled: Boolean(id),
      },
    }
  );

  const TABLE_HEAD: TableHeadCellProps<keyof MappedUserOtcTrades | ''>[] = [
    { label: t('row'), id: 'id' },
    { label: t('cryptocurrency'), id: '' },
    { label: t('assets'), id: '' },
    { label: t('asset-value-in-tomans'), id: '' },
  ];

  return (
    <Paper
      // TODO: need to apply "ss02" class dynamically due to cover font family changes
      className="ss02"
    >
      <Stack direction="row" alignItems="center" justifyContent="start" sx={{ p: 2 }}>
        <Stack direction="column" gap={0.5}>
          <Typography variant="caption">مجموع دارایی‌ها</Typography>
          <Typography variant="h5">{`${fThousandSeparator(data?.totalValueInUsdt)} ${t('usdt')}`}</Typography>
          <Typography variant="caption">{`= ${fThousandSeparator(data?.totalValueInToman)} ${t('toman')}`}</Typography>
        </Stack>
      </Stack>
      <Scrollbar>
        <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 960 }}>
          <TableHeadCustom
            order={table.order}
            orderBy={table.orderBy}
            headCells={TABLE_HEAD}
            rowCount={data?.rows.length}
            numSelected={table.selected.length}
            onSort={table.onSort}
          />

          <TableBody>
            {data?.rows.map((row, index) => (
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
        count={data?.rows.length || 0}
        rowsPerPage={table.rowsPerPage}
        onPageChange={table.onChangePage}
        onRowsPerPageChange={table.onChangeRowsPerPage}
      />
    </Paper>
  );
};
