import type { SearchInternalTransfersSortColumnsType } from '@/api/generated/api';
import type { TableHeadCellProps } from '@/components/table';
import type { MappedSearchInternalTransfersInput } from '@/domains/ledger/mappers/search-internal-transfers.mapper';
import type { FC, ReactNode } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';

import { Table, TableBody } from '@mui/material';

import { useParams } from '@/routes/hooks';

import { useSearchInternalTransfers } from '@/domains/ledger/hooks/useSearchInternalTransfers';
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

import { useResetPageOnChange } from '@/hooks/use-reset-page-on-change';
import { useTableSearchParams } from '@/hooks/use-table-search-params';

import { TransactionsToolbar } from '../../transactions-toolbar';
import { AllInternalTransferRow } from './all-internal-transfer-table-row';
import { AllInternalTransfersFilters } from './filters';
import { defaultValues, getFormSchema, type FormValues } from './schema';

// ----------------------------------------------------------------------

interface AllInternalTransfersProps {
  segments: ReactNode;
}

// ----------------------------------------------------------------------

/**
 * «انتقال داخلی» — the ledger transfers between this user and another, read one
 * side at a time: what they received, or what they sent.
 */
export const AllInternalTransfers: FC<AllInternalTransfersProps> = ({ segments }) => {
  const { t } = useTranslate('common');

  const { id } = useParams();

  const table = useTable({
    defaultOrderBy: 'created_at',
    defaultOrder: 'desc',
    defaultRowsPerPage: 10,
  });

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t)),
    defaultValues,
  });

  // Not a query parameter itself, so it stays out of `filterFields` and resets
  // the page on its own.
  const direction = useWatch({ control: methods.control, name: 'direction' });

  useResetPageOnChange(table, [direction]);

  // ── Params ───────────────────────────────────────────────────────────────
  const params = useTableSearchParams<MappedSearchInternalTransfersInput, FormValues>({
    control: methods.control,
    filterFields: ['currency_type', 'created_at_from', 'created_at_to'],
    table,
  });

  const { data, isFetching } = useSearchInternalTransfers(
    {
      ...params,
      ...(direction === 'SENT' ? { sender_user_uuid: id } : { receiver_user_uuid: id }),
    },
    { query: { enabled: Boolean(id) } }
  );

  const rows = data?.rows ?? [];

  // Only the columns the endpoint can sort by carry an `id`.
  const TABLE_HEAD: TableHeadCellProps<SearchInternalTransfersSortColumnsType>[] = [
    { label: t('row') },
    { label: t('cryptocurrency') },
    { label: t('date'), id: 'created_at' },
    { label: t('amount') },
    { label: t(direction === 'SENT' ? 'destination-wallet' : 'source-wallet') },
  ];

  return (
    <>
      <Form methods={methods}>
        <TransactionsToolbar segments={segments}>
          <AllInternalTransfersFilters />
        </TransactionsToolbar>
      </Form>
      <Scrollbar>
        <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 800 }}>
          <TableHeadCustom
            order={table.order}
            orderBy={table.orderBy}
            headCells={TABLE_HEAD}
            rowCount={rows.length}
            onSort={table.onSort}
          />

          <TableBody>
            {isFetching ? (
              <TableSkeleton rowCount={table.rowsPerPage} cellCount={TABLE_HEAD.length} />
            ) : (
              <>
                {rows.map((row, index) => (
                  <AllInternalTransferRow
                    key={row.id}
                    rowNumber={table.page * table.rowsPerPage + index + 1}
                    row={row}
                    direction={direction}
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
