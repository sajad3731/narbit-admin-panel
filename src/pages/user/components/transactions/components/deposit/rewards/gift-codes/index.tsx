import type { GiftCodePayoutSortFieldType } from '@/api/generated/api';
import type { TableHeadCellProps } from '@/components/table';
import type { FC } from 'react';

import { Table, TableBody } from '@mui/material';

import { useParams } from '@/routes/hooks';

import { useSearchUserGiftCodePayouts } from '@/domains/marketing/hooks/useSearchUserGiftCodePayouts';
import { useTranslate } from '@/locales';

import { Scrollbar } from '@/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from '@/components/table';

import { GiftCodesTableRow } from './gift-codes-table-row';

// ----------------------------------------------------------------------

/**
 * «کدهای هدیه» — the gift codes this user has redeemed. The payouts are read
 * from the user's side, so each row is one code they received rather than one
 * code a campaign issued.
 */
export const GiftCodes: FC = () => {
  const { t } = useTranslate('common');

  const { id } = useParams();

  const table = useTable({
    defaultOrderBy: 'created_at',
    defaultOrder: 'desc',
    defaultRowsPerPage: 10,
  });

  const { data, isFetching } = useSearchUserGiftCodePayouts(id, {
    page: table.page,
    rowsPerPage: table.rowsPerPage,
    orderBy: table.orderBy,
    order: table.order,
  });

  const rows = data?.rows ?? [];

  // Only the columns the endpoint can sort by carry an `id`.
  const TABLE_HEAD: TableHeadCellProps<GiftCodePayoutSortFieldType>[] = [
    { label: t('row') },
    { label: t('cryptocurrency') },
    { label: t('received-amount'), id: 'amount' },
    { label: t('transactions.gift-code') },
    { label: t('transactions.receive-date'), id: 'created_at' },
    { label: t('transactions.gift-code-status') },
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
                  <GiftCodesTableRow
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
        count={data?.total_count || 0}
        rowsPerPage={table.rowsPerPage}
        onPageChange={table.onChangePage}
        onRowsPerPageChange={table.onChangeRowsPerPage}
      />
    </>
  );
};
