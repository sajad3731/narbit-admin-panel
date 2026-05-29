import type { TableHeadCellProps } from 'src/components/table';
import type {
  MappedUserOtcTrades,
  MappedUserOtcTradesInput,
} from 'src/domains/otc/mappers/user-otc-trades.mapper';
import type { FormValues } from './components/schema';

import { zodResolver } from '@hookform/resolvers/zod';
import { useDebounce } from 'minimal-shared/hooks';
import { type FC, useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { Paper, Table, TableBody } from '@mui/material';

import { useSearchDetector } from 'src/hooks/use-search-detector';

import { cleanEmptyParams } from 'src/utils/clean-empty-params';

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

import { defaultValues, getFormSchema } from './components/schema';
import { SearchForm } from './components/search-form';
import { TradeDetailsModal } from './components/trade-modal';
import { TradesTableRow } from './components/trades-table-row';

interface TradesProps {
  id?: string;
}

export const Trades: FC<TradesProps> = ({ id }) => {
  const [selectedRow, setSelectedRow] = useState<string | null>(null);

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

  const search = useWatch({ control: methods.control, name: 'search' });
  const markets = useWatch({ control: methods.control, name: 'markets' });

  const debouncedSearch = useDebounce(search || '', 500);

  const detectedSearch = useSearchDetector<keyof MappedUserOtcTradesInput>(
    debouncedSearch,
    tradesSearchConfig
  );

  const rawParams = useMemo(
    () =>
      ({
        page: table.page,
        rowsPerPage: table.rowsPerPage,
        order: table.order,
        orderBy: table.orderBy,
        id,
        baseCurrency: markets,
        ...(detectedSearch && { [detectedSearch.key]: detectedSearch.value }),
      }) as MappedUserOtcTradesInput,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      table.page,
      table.rowsPerPage,
      table.order,
      table.orderBy,
      detectedSearch?.key,
      detectedSearch?.value,
      markets,
      id,
    ]
  );

  const params: MappedUserOtcTradesInput = useMemo(() => cleanEmptyParams(rawParams), [rawParams]);

  const { data, isFetching } = useUserOtcTrades(params);

  const rows = data?.rows ?? [];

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
