import type { CampaignPayoutSortFieldType } from '@/api/generated/api';
import type { TableHeadCellProps } from '@/components/table';
import type { MappedSearchUserPayoutsInput } from '@/domains/report/mappers/search-user-payouts.mapper';
import type { FC, ReactNode } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { Table, TableBody } from '@mui/material';

import { useParams } from '@/routes/hooks';

import { useSearchUserPayouts } from '@/domains/report/hooks/useSearchUserPayouts';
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

import { TransactionsToolbar } from '../../../transactions-toolbar';
import { CampaignPayoutsTableRow } from './campaign-payouts-table-row';
import { CampaignPayoutsFilters } from './filters';
import { defaultValues, getFormSchema, type FormValues } from './schema';

// ----------------------------------------------------------------------

interface CampaignPayoutsProps {
  segments: ReactNode;
}

// ----------------------------------------------------------------------

/**
 * «جوایز کمپین» — the campaign rewards this user has received, read from the
 * user's side: each row is one payout they were paid rather than one a campaign
 * issued, whether they were the referrer, the referee or the campaign's own
 * subject.
 */
export const CampaignPayouts: FC<CampaignPayoutsProps> = ({ segments }) => {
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

  // ── Params ───────────────────────────────────────────────────────────────
  const params = useTableSearchParams<MappedSearchUserPayoutsInput, FormValues>({
    control: methods.control,
    filterFields: ['participator_types', 'created_at_from', 'created_at_to'],
    table,
  });

  const { data, isFetching } = useSearchUserPayouts(id, params);

  const rows = data?.rows ?? [];

  // Only the columns the endpoint can sort by carry an `id` — `value_in_irr` is
  // sortable too, but the rows carry no such value to show.
  const TABLE_HEAD: TableHeadCellProps<CampaignPayoutSortFieldType>[] = [
    { label: t('row') },
    { label: t('cryptocurrency') },
    { label: t('received-amount'), id: 'amount' },
    { label: t('user') },
    { label: t('transactions.campaign') },
    { label: t('transactions.receive-date'), id: 'created_at' },
  ];

  return (
    <>
      <Form methods={methods}>
        <TransactionsToolbar segments={segments}>
          <CampaignPayoutsFilters />
        </TransactionsToolbar>
      </Form>
      <Scrollbar>
        <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 960 }}>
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
                  <CampaignPayoutsTableRow
                    key={row.id}
                    rowNumber={table.page * table.rowsPerPage + index + 1}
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
        count={data?.total_count || 0}
        rowsPerPage={table.rowsPerPage}
        onPageChange={table.onChangePage}
        onRowsPerPageChange={table.onChangeRowsPerPage}
      />
    </>
  );
};
