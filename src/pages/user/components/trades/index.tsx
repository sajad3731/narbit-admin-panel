import type { FC } from 'react';
import type { TableHeadCellProps } from '@/components/table';
import type { MappedSearchOtcTrades } from '@/domains/otc/mappers/search-otc-trades.mapper';

import { useState } from 'react';

import { Paper, Table, TableBody } from '@mui/material';

import { useTranslate } from '@/locales';

import { Form } from '@/components/hook-form';
import { Scrollbar } from '@/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
} from '@/components/table';

import { TradeDetailsModal } from './components/modal/more-details-modal';
import { TradesToolbar } from './components/toolbar';
import { TradesTableRow } from './components/table/trades-table-row';
import { useUserTrades } from './use-user-trades';

interface TradesProps {
  id?: string;
}

export const Trades: FC<TradesProps> = ({ id }) => {
  const [selectedTradeUuid, setSelectedTradeUuid] = useState<string | null>(null);

  const { t } = useTranslate('common');

  const { methods, table, isFetching, rows, total, onChangeSide } = useUserTrades(id);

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
          <TradesToolbar onChangeSide={onChangeSide} />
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
          count={total}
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
