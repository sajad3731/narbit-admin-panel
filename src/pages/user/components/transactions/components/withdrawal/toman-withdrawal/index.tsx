import type { TableHeadCellProps } from '@/components/table';
import type { MappedSearchOtcTrades } from '@/domains/otc/mappers/search-otc-trades.mapper';
import type { MappedSearchWithdrawalsInput } from '@/domains/withdrawal/mappers/search-withdrawals.mapper';

import { zodResolver } from '@hookform/resolvers/zod';
import { type FC, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';

import { Table, TableBody } from '@mui/material';

import { useParams } from '@/routes/hooks';

import { useSearchWithdrawals } from '@/domains/withdrawal/hooks/useSearchWithdrawals';
import { useTranslate } from '@/locales';

import { Form } from '@/components/hook-form';
import { Scrollbar } from '@/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from '@/components/table';

import { useTableSearchParams } from '@/hooks/use-table-search-params';
import { TransactionsToolbar } from '../../transactions-toolbar';
import { TomanWithdrawalFilters } from './filters';
import { defaultValues, getFormSchema, type FormValues } from './schema';
import { TomanWithdrawalTableRow } from './toman-withdrawal-table-row';

// ----------------------------------------------------------------------

interface TomanWithdrawalProps {
  segments: ReactNode;
}

// ----------------------------------------------------------------------

export const TomanWithdrawal: FC<TomanWithdrawalProps> = ({ segments }) => {
  const { t } = useTranslate('common');

  const { id } = useParams();

  const table = useTable({
    defaultOrderBy: 'createdAt',
    defaultOrder: 'desc',
    defaultRowsPerPage: 10,
  });

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t)),
    defaultValues,
  });

  // ── Params ───────────────────────────────────────────────────────────────
  const params = useTableSearchParams<MappedSearchWithdrawalsInput, FormValues>({
    control: methods.control,
    filterFields: ['bank', 'status', 'from', 'to'],
    table,
  });

  const { data, isFetching } = useSearchWithdrawals({ userId: id, ...params });
  const rows = data?.rows ?? [];

  const TABLE_HEAD: TableHeadCellProps<keyof MappedSearchOtcTrades>[] = [
    { label: t('row'), id: 'id' },
    { label: t('bank') },
    { label: t('registration-date') },
    { label: t('update-date') },
    { label: t('amount') },
    { label: t('fee') },
    { label: t('receive') },
    { label: t('sheba') },
    { label: t('card-number') },
    { label: t('tracking-code') },
    { label: t('status'), id: 'status' },
  ];

  return (
    <>
      <Form methods={methods}>
        <TransactionsToolbar segments={segments}>
          <TomanWithdrawalFilters />
        </TransactionsToolbar>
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
                  <TomanWithdrawalTableRow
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
    </>
  );
};
