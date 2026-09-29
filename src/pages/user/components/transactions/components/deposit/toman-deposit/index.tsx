import type { TableHeadCellProps } from '@/components/table';
import type {
  MappedSearchDeposits,
  MappedSearchDepositsInput,
} from '@/domains/deposits/mappers/search-deposits.mapper';

import { zodResolver } from '@hookform/resolvers/zod';
import { type FC, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';

import { Table, TableBody } from '@mui/material';

import { useParams } from '@/routes/hooks';

import { useSearchDeposits } from '@/domains/deposits/hooks/useSearchDeposits';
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
import { TomanDepositFilters } from './filters';
import { defaultValues, getFormSchema, type FormValues } from './schema';
import { TomanDepositTableRow } from './toman-deposit-table-row';

// ----------------------------------------------------------------------

interface TomanDepositProps {
  segments: ReactNode;
}

// ----------------------------------------------------------------------

export const TomanDeposit: FC<TomanDepositProps> = ({ segments }) => {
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
  const params = useTableSearchParams<MappedSearchDepositsInput, FormValues>({
    control: methods.control,
    filterFields: ['type', 'from', 'to', 'status'],
    table,
  });

  const { data, isFetching } = useSearchDeposits({ userId: id, ...params });

  const rows = data?.rows ?? [];

  const TABLE_HEAD: TableHeadCellProps<keyof MappedSearchDeposits>[] = [
    { label: t('row') },
    { label: t('bank') },
    { label: t('registration-date'), id: 'createdAt' },
    { label: t('update-date') },
    { label: t('amount') },
    { label: t('fee') },
    { label: t('deposit') },
    { label: t('source-account') },
    { label: t('source-card-number') },
    { label: t('deposit-type') },
    { label: t('status') },
  ];

  return (
    <>
      <Form methods={methods}>
        <TransactionsToolbar segments={segments}>
          <TomanDepositFilters />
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
                  <TomanDepositTableRow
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
