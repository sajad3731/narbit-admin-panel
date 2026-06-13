import type { TableHeadCellProps } from 'src/components/table';
import type {
  MappedUserAccounts,
  MappedUserAccountsInput,
} from 'src/domains/accounts/mappers/search-user-accounts.mapper';

import { useMemo, type FC } from 'react';

import { Paper, Stack, Table, TableBody, Typography } from '@mui/material';

import { fThousandSeparator } from 'src/utils/number';
import { cleanEmptyParams } from 'src/utils/params';

import { useUserAccounts } from 'src/domains/accounts/hooks/useSearchUserAccounts';
import { useTranslate } from 'src/locales';

import { Scrollbar } from 'src/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from 'src/components/table';

import { WalletTableRow } from './wallet-table-row';

interface WalletProps {
  id?: string;
}

export const Wallet: FC<WalletProps> = ({ id }) => {
  const { t } = useTranslate('common');

  const table = useTable({
    defaultOrderBy: 'createdAt',
    defaultOrder: 'desc',
    defaultRowsPerPage: 10,
  });

  const rawParams: MappedUserAccountsInput = useMemo(
    () =>
      ({
        page: table.page,
        rowsPerPage: table.rowsPerPage,
        order: table.order,
        orderBy: 'createdAt',
      }) as MappedUserAccountsInput,
    [table.page, table.rowsPerPage, table.order]
  );

  const params: MappedUserAccountsInput = useMemo(() => cleanEmptyParams(rawParams), [rawParams]);

  const { data, isFetching } = useUserAccounts(id, params);
  const rows = data?.rows ?? [];

  const TABLE_HEAD: TableHeadCellProps<keyof MappedUserAccounts | ''>[] = [
    { label: t('row') },
    { label: t('cryptocurrency') },
    { label: t('total-assets') },
    { label: t('tradable-assets'), id: 'available' },
    { label: t('blocked-assets'), id: 'blocked' },
    { label: t('asset-value-in-toman'), id: 'value_in_irr' },
    { label: t('asset-value-in-usdt'), id: 'valueInUsdt' },
  ];

  return (
    <Paper
      // TODO: need to apply "ss02" class dynamically due to cover font family changes
      className="ss02"
    >
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'start',
          p: 2,
        }}
      >
        <Stack
          direction="column"
          sx={{
            gap: 0.5,
          }}
        >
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
            {isFetching ? (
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
