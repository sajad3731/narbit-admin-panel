import type { TableHeadCellProps } from 'src/components/table';
import type {
  MappedSearchOtcTrades,
  MappedSearchOtcTradesInput,
} from 'src/domains/otc/mappers/search-otc-trades.mapper';

import { zodResolver } from '@hookform/resolvers/zod';
import { type FC, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Paper, Table, TableBody } from '@mui/material';

import { tradesSearchConfig } from 'src/configs/search-configs';
import { useUserOtcTrades } from 'src/domains/otc/hooks/useUserOtcTrades';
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
import type { FormValues } from './components/table/schema';
import { defaultValues, getFormSchema } from './components/table/schema';
import { SearchForm } from './components/table/search-form';
import { TradesTableRow } from './components/table/trades-table-row';
import { TradeDetailsModal } from './components/modal/more-details-modal';

interface TradesProps {
  id?: string;
}

export const Trades: FC<TradesProps> = ({ id }) => {
  const [selectedTradeUuid, setSelectedTradeUuid] = useState<string | null>(null);

  const { t } = useTranslate('common');

  const table = useTable({
    defaultOrderBy: 'createdAt',
    defaultOrder: 'desc',
    defaultRowsPerPage: 10,
  });

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t) as any),
    defaultValues,
  });

  // ── Params ───────────────────────────────────────────────────────────────
  const params = useTableSearchParams<MappedSearchOtcTradesInput, FormValues>({
    control: methods.control,
    searchField: 'search',
    filterFields: ['baseCurrency', 'from', 'to'],
    searchConfig: tradesSearchConfig,
    table,
  });

  const { data, isFetching } = useUserOtcTrades({ id, ...params });

  const rows = data?.rows ?? [];

  const TABLE_HEAD: TableHeadCellProps<keyof MappedSearchOtcTrades>[] = [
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
      <Paper className="ss02">
        <Form methods={methods}>
          <SearchForm />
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
                    <TradesTableRow
                      rowNumber={table.page * table.rowsPerPage + index + 1}
                      key={row.id}
                      row={row}
                      onRowAction={() => setSelectedTradeUuid(row.id)}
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
      <TradeDetailsModal
        open={!!selectedTradeUuid}
        otcTradeUuid={selectedTradeUuid}
        onClose={() => setSelectedTradeUuid(null)}
        onOpenTrade={setSelectedTradeUuid}
      />
    </>
  );
};
