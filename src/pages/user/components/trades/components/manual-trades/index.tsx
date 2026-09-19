import type { ManualTradeSortFieldType } from '@/api/generated/api';
import type { TableHeadCellProps } from '@/components/table';
import type { MappedSearchManualTradesInput } from '@/domains/report/mappers/search-manual-trades.mapper';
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

import { useSearchManualTrades } from '@/domains/report/hooks/useSearchManualTrades';
import { useTableSearchParams } from '@/hooks/use-table-search-params';
import { ManualTradeModal } from '@/pages/financial/manual-trade/components/modal';
import { ManualTradeTableRow } from '@/pages/financial/manual-trade/components/table/table-row';

import { ManualTradesFilters } from './filters';
import { defaultValues, getFormSchema } from './schema';

// ----------------------------------------------------------------------

interface ManualTradesProps {
  /** The user's phone, `09…`. */
  phone?: string;
}

/**
 * The manual trades an admin recorded for this user. The endpoint has no user
 * filter, only a phone search — a full number matches its owner alone.
 */
export const ManualTrades: FC<ManualTradesProps> = ({ phone }) => {
  // =============== STATES =============== //
  const [editedTrade, setEditedTrade] = useState<string | null>(null);

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const table = useTable({
    defaultOrderBy: 'created_at',
    defaultOrder: 'desc',
    defaultRowsPerPage: 10,
  });

  // =============== FORM =============== //
  const formSchema = useMemo(() => getFormSchema(t), [t]);

  const methods = useForm<FormValues>({
    resolver: zodResolver(formSchema as any),
    defaultValues,
    mode: 'onBlur',
  });

  // =============== API CALL =============== //
  const params = useTableSearchParams<MappedSearchManualTradesInput, FormValues>({
    control: methods.control,
    filterFields: ['status_types', 'created_at_from', 'created_at_to'],
    table,
  });

  // Held back until the user has loaded: without a phone the search is empty
  // and the endpoint answers with every user's trades.
  const { data, isFetching } = useSearchManualTrades(
    { ...params, search: phone },
    { query: { enabled: Boolean(phone) } }
  );
  const rows = data?.rows ?? [];

  // =============== TABLE DATA =============== //
  // Only the columns the endpoint can sort by carry an `id`.
  const TABLE_HEAD: TableHeadCellProps<ManualTradeSortFieldType>[] = [
    { label: t('payment-currency') },
    { label: t('payment-amount') },
    { label: t('received-currency') },
    { label: t('received-amount') },
    { label: t('unit-price') },
    { label: t('status'), id: 'status_type' },
    { label: t('registration-date'), id: 'created_at' },
    { label: t('action') },
  ];

  return (
    <>
      <Form methods={methods}>
        <ManualTradesFilters />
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
                {rows.map((row) => (
                  <ManualTradeTableRow
                    key={row.id}
                    row={row}
                    showUser={false}
                    onEdit={() => setEditedTrade(row.id)}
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
        count={data?.total_count ?? 0}
        rowsPerPage={table.rowsPerPage}
        onPageChange={table.onChangePage}
        onRowsPerPageChange={table.onChangeRowsPerPage}
      />

      <ManualTradeModal
        open={!!editedTrade}
        id={editedTrade}
        onClose={() => setEditedTrade(null)}
      />
    </>
  );
};
