import type { TableHeadCellProps } from 'src/components/table';
import type { MappedSearchOtcTrades } from 'src/domains/otc/mappers/search-otc-trades.mapper';
import type { MappedSearchWithdrawalsInput } from 'src/domains/withdrawal/mappers/search-withdrawals.mapper';

import { type FC } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Table, TableBody } from '@mui/material';

import { useParams } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';
import { useSearchWithdrawals } from 'src/domains/withdrawal/hooks/useSearchWithdrawals';

import { Form } from 'src/components/hook-form';
import { Scrollbar } from 'src/components/scrollbar';
import {
  useTable,
  TableNoData,
  TableSkeleton,
  TableHeadCustom,
  TablePaginationCustom,
} from 'src/components/table';

import { SearchForm } from './search-form';
import { TomanWithdrawalTableRow } from './toman-withdrawal-table-row';
import { getFormSchema, defaultValues, type FormValues } from './schema';
import { useTableSearchParams } from 'src/hooks/use-table-search-params';

export const TomanWithdrawal: FC = () => {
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

  const { data, refetch, isFetching } = useSearchWithdrawals({ userId: id, ...params });
  const rows = data?.rows ?? [];

  const TABLE_HEAD: TableHeadCellProps<keyof MappedSearchOtcTrades>[] = [
    { label: t('row'), id: 'id' },
    { label: t('bank') },
    { label: t('registration-date') },
    { label: t('update-date') },
    { label: t('amount') },
    { label: t('fee') },
    { label: t('sheba') },
    { label: t('card-number') },
    { label: t('tracking-code') },
    { label: t('status'), id: 'status' },
  ];

  return (
    <>
      <Form methods={methods}>
        <SearchForm onRefetch={refetch} />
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
