import type { FormValues } from './components/schema';
import type { TableHeadCellProps } from 'src/components/table';
import type { MappedUserOtcTrades } from 'src/domains/otc/mappers/user-otc-trades.mapper';

import { type FC, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDebounce } from 'minimal-shared/hooks';
import { zodResolver } from '@hookform/resolvers/zod';

import { Paper, Table, TableBody } from '@mui/material';

import { useTranslate } from 'src/locales';
import { useUserOtcTrades } from 'src/domains/otc/hooks/useUserOtcTrades';

import { Scrollbar } from 'src/components/scrollbar';
import {
  useTable,
  TableNoData,
  TableSkeleton,
  TableHeadCustom,
  TablePaginationCustom,
} from 'src/components/table';

import { SearchForm } from './components/search-form';
import { TradeDetailsModal } from './components/trade-modal';
import { TradesTableRow } from './components/trades-table-row';
import { getFormSchema, defaultValues } from './components/schema';

interface TradesProps {
  id?: string;
}

export const Trades: FC<TradesProps> = ({ id }) => {
  const [selectedRow, setSelectedRow] = useState<string | null>(null);

  const { t } = useTranslate('common');

  const table = useTable();

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t)),
    defaultValues,
  });

  const { search, markets } = methods.watch();
  const debouncedSearch = useDebounce(search, 500);

  const { data, isPending, isFetching } = useUserOtcTrades(
    {
      id,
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

  const TABLE_HEAD: TableHeadCellProps<keyof MappedUserOtcTrades>[] = [
    { label: t('row') },
    { label: t('payment-currency'), id: 'paymentCurrency' },
    { label: t('payment-amount'), id: 'paymentAmount' },
    { label: t('received-currency'), id: 'receivedCurrency' },
    { label: t('received-amount'), id: 'receivedAmount' },
    { label: t('unit-price'), id: 'unitPrice' },
    { label: t('status'), id: 'status' },
    { label: t('date'), id: 'date' },
    { label: '' },
  ];

  return (
    <>
      <Paper
        // TODO: need to apply "ss02" class dynamically due to cover font family changes
        className="ss02"
      >
        <SearchForm />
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
                    <TradesTableRow
                      rowNumber={table.page * table.rowsPerPage + index + 1}
                      key={row.id}
                      row={row}
                      onRowAction={() => setSelectedRow(row.id)}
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
      <TradeDetailsModal open={!!selectedRow} onClose={() => setSelectedRow(null)} />
    </>
  );
};
