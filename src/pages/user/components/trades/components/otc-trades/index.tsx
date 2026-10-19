import type { TradeSideType } from '@/api/generated/api';
import type { TableHeadCellProps } from '@/components/table';
import type {
  MappedSearchOtcTrades,
  MappedSearchOtcTradesInput,
} from '@/domains/otc/mappers/search-otc-trades.mapper';
import type { FormValues } from './schema';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useState, type FC } from 'react';
import { useForm } from 'react-hook-form';

import { Table, TableBody } from '@mui/material';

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

import { useUserOtcTrades } from '@/domains/otc/hooks/useUserOtcTrades';
import { useTableSearchParams } from '@/hooks/use-table-search-params';

import { TradeDetailsModal } from '../modal/more-details-modal';
import { OtcTradesFilters } from './filters';
import { defaultValues, getFormSchema } from './schema';
import { OtcTradesTableRow } from './table-row';

// ----------------------------------------------------------------------

interface OtcTradesProps {
  /** The user's uuid. */
  id?: string;
  side: TradeSideType;
}

export const OtcTrades: FC<OtcTradesProps> = ({ id, side }) => {
  // =============== STATES =============== //
  const [selectedTradeUuid, setSelectedTradeUuid] = useState<string | null>(null);

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const table = useTable({
    defaultOrderBy: 'createdAt',
    defaultOrder: 'desc',
    defaultRowsPerPage: 10,
  });

  // =============== FORM =============== //
  const formSchema = useMemo(() => getFormSchema(t), [t]);

  const methods = useForm<FormValues>({
    resolver: zodResolver(formSchema as any),
    defaultValues,
  });

  // =============== API CALL =============== //
  const params = useTableSearchParams<MappedSearchOtcTradesInput, FormValues>({
    control: methods.control,
    filterFields: [
      'status',
      'strategy',
      'orderType',
      'receivedCurrency',
      'paidCurrency',
      'from',
      'to',
    ],
    table,
  });

  const { data, isFetching } = useUserOtcTrades({ ...params, id, side });
  const rows = data?.rows ?? [];

  // =============== TABLE DATA =============== //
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
      <Form methods={methods}>
        <OtcTradesFilters side={side} />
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
                  <OtcTradesTableRow
                    key={row.id}
                    rowNumber={table.page * table.rowsPerPage + index + 1}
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
        count={data?.total ?? 0}
        rowsPerPage={table.rowsPerPage}
        onPageChange={table.onChangePage}
        onRowsPerPageChange={table.onChangeRowsPerPage}
      />

      <TradeDetailsModal
        open={!!selectedTradeUuid}
        otcTradeUuid={selectedTradeUuid}
        onClose={() => setSelectedTradeUuid(null)}
        onOpenTrade={setSelectedTradeUuid}
      />
    </>
  );
};
