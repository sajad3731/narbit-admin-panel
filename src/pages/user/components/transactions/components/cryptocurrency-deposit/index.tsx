import type { TableHeadCellProps } from 'src/components/table';
import type {
  MappedSearchOtcTrades,
  MappedSearchOtcTradesInput,
} from 'src/domains/otc/mappers/search-otc-trades.mapper';

import { type FC } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Table, TableBody } from '@mui/material';

import { useParams } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';
import { useUserOtcTrades } from 'src/domains/otc/hooks/useUserOtcTrades';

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
import { getFormSchema, defaultValues, type FormValues } from './schema';
import { useTableSearchParams } from 'src/hooks/use-table-search-params';

export const CryptocurrencyDeposit: FC = () => {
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
  const params = useTableSearchParams<MappedSearchOtcTradesInput, FormValues>({
    control: methods.control,
    filterFields: ['network', 'from', 'to'],
    table,
  });

  const { data, refetch, isFetching } = useUserOtcTrades({ id, ...params });
  const rows = data?.rows ?? [];

  const TABLE_HEAD: TableHeadCellProps<keyof MappedSearchOtcTrades>[] = [
    { label: t('row'), id: 'id' },
    { label: t('cryptocurrency'), id: 'paymentCurrency' },
    { label: t('registration-date'), id: 'paymentAmount' },
    { label: t('quantity'), id: 'receivedCurrency' },
    { label: t('network'), id: 'receivedAmount' },
    { label: t('fee'), id: 'unitPrice' },
    { label: t('source-address'), id: 'status' },
    { label: t('action') },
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
              <TableNoData notFound={!rows.length} />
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
