import type { TableHeadCellProps } from 'src/components/table';
import type { MappedUserAccounts } from 'src/domains/accounts/mappers/user-accounts.mapper';

import { type FC } from 'react';

import { Paper, Stack, Table, TableBody, Typography } from '@mui/material';

import { fThousandSeparator } from 'src/utils/format-number';

import { useTranslate } from 'src/locales';
import { useUserAccounts } from 'src/domains/accounts/hooks/useUserAccounts';

import { Scrollbar } from 'src/components/scrollbar';
import {
  useTable,
  TableNoData,
  TableSkeleton,
  TableHeadCustom,
  TablePaginationCustom,
} from 'src/components/table';

import { WalletTableRow } from './wallet-table-row';

interface WalletProps {
  id?: string;
}

export const Wallet: FC<WalletProps> = ({ id }) => {
  const { t } = useTranslate('common');

  const table = useTable();

  const { data, isPending, isFetching } = useUserAccounts(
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
  const rows = data?.rows ?? [];
  const isLoading = isPending || isFetching;

  const TABLE_HEAD: TableHeadCellProps<keyof MappedUserAccounts | ''>[] = [
    { label: t('row') },
    { label: t('cryptocurrency') },
    { label: t('total-assets') },
    { label: t('tradable-assets'), id: 'available' },
    { label: t('blocked-assets'), id: 'blocked' },
    { label: t('asset-value-in-tomans'), id: 'valueInToman' },
    { label: t('asset-value-in-usdt'), id: 'valueInUsdt' },
  ];

  return (
    <Paper
      // TODO: need to apply "ss02" class dynamically due to cover font family changes
      className="ss02"
    >
      <Stack direction="row" alignItems="center" justifyContent="start" sx={{ p: 2 }}>
        <Stack direction="column" gap={0.5}>
          <Typography variant="caption">{t('total-assets')}</Typography>
          <Typography variant="h5">{`${data?.totalValueInUsdt ? fThousandSeparator(data?.totalValueInUsdt) : '-'} ${t('usdt')}`}</Typography>
          <Typography variant="caption">{`= ${data?.totalValueInToman ? fThousandSeparator(data?.totalValueInToman) : '-'} ${t('toman')}`}</Typography>
        </Stack>
      </Stack>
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
                  <WalletTableRow
                    rowNumber={table.page * table.rowsPerPage + index + 1}
                    key={row.id}
                    row={row}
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
