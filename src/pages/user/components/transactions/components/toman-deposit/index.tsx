import type { TableHeadCellProps } from 'src/components/table';
import type {
  MappedSearchDeposits,
  MappedSearchDepositsInput,
} from 'src/domains/deposits/mappers/search-deposits.mapper';

import { zodResolver } from '@hookform/resolvers/zod';
import { type FC } from 'react';
import { useForm } from 'react-hook-form';

import { Table, TableBody } from '@mui/material';

import { useParams } from 'src/routes/hooks';

import { useSearchDeposits } from 'src/domains/deposits/hooks/useSearchDeposits';
import { useTranslate } from 'src/locales';

import { Form } from 'src/components/hook-form';
import { Scrollbar } from 'src/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from 'src/components/table';

import { useTableSearchParams } from 'src/hooks/use-table-search-params';
import { defaultValues, getFormSchema, type FormValues } from './schema';
import { SearchForm } from './search-form';
import { TomanDepositTableRow } from './toman-deposit-table-row';

export const TomanDeposit: FC = () => {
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

  const { data, refetch, isFetching } = useSearchDeposits({ userId: id, ...params });

  const rows = data?.rows ?? [];

  const TABLE_HEAD: TableHeadCellProps<keyof MappedSearchDeposits>[] = [
    { label: t('row') },
    { label: t('bank') },
    { label: t('registration-date'), id: 'createdAt' },
    { label: t('update-date') },
    { label: t('amount') },
    { label: t('fee') },
    { label: t('source-account') },
    { label: t('source-card-number') },
    { label: t('deposit-type') },
    { label: t('status') },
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
