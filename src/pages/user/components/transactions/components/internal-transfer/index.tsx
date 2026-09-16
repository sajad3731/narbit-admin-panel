import type { SearchInternalTransfersSortColumnsType } from '@/api/generated/api';
import type { TableHeadCellProps } from '@/components/table';
import type { FC } from 'react';

import { Table, TableBody } from '@mui/material';

import { useParams } from '@/routes/hooks';

import { useSearchInternalTransfers } from '@/domains/ledger/hooks/useSearchInternalTransfers';
import { useTranslate } from '@/locales';

import { Scrollbar } from '@/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from '@/components/table';

import { InternalTransferTableRow } from './internal-transfer-table-row';

// ----------------------------------------------------------------------

/**
 * «انتقال داخلی» — transfers other users sent this one. It sits on the deposit
 * side, so only the receiving half is listed; the same endpoint read from the
 * sender's side would belong under «برداشت».
 */
export const InternalTransfer: FC = () => {
  const { t } = useTranslate('common');

  const { id } = useParams();

  const table = useTable({
    defaultOrderBy: 'created_at',
    defaultOrder: 'desc',
    defaultRowsPerPage: 10,
  });

  const { data, isFetching } = useSearchInternalTransfers(
    {
      receiver_user_uuid: id,
      page: table.page,
      rowsPerPage: table.rowsPerPage,
      orderBy: table.orderBy as SearchInternalTransfersSortColumnsType,
      order: table.order,
    },
    { query: { enabled: Boolean(id) } }
  );

  const rows = data?.rows ?? [];

  // Only the columns the endpoint can sort by carry an `id`.
  const TABLE_HEAD: TableHeadCellProps<SearchInternalTransfersSortColumnsType>[] = [
    { label: t('row') },
    { label: t('cryptocurrency') },
    { label: t('date'), id: 'created_at' },
    { label: t('amount') },
    { label: t('source-wallet') },
  ];

  return (
    <>
      <Scrollbar>
        <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 800 }}>
          <TableHeadCustom
            order={table.order}
            orderBy={table.orderBy}
            headCells={TABLE_HEAD}
            rowCount={rows.length}
            onSort={table.onSort}
          />

          <TableBody>
            {isFetching ? (
              <TableSkeleton rowCount={table.rowsPerPage} cellCount={TABLE_HEAD.length} />
            ) : (
              <>
                {rows.map((row, index) => (
                  <InternalTransferTableRow
                    key={row.id}
                    rowNumber={table.page * table.rowsPerPage + index + 1}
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
    </>
  );
};
