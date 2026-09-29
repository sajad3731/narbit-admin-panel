import type { SearchWithdrawsSortColumnsType } from '@/api/generated/api';
import type { TableHeadCellProps } from '@/components/table';
import type { MappedSearchCryptoWithdrawalsInput } from '@/domains/crypto/mappers/search-crypto-withdrawals.mapper';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState, type FC, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';

import { Table, TableBody } from '@mui/material';

import { useParams } from '@/routes/hooks';

import { useSearchCryptoWithdrawals } from '@/domains/crypto/hooks/useSearchCryptoWithdrawals';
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

import {
  WithdrawModals,
  type WithdrawModalStep,
} from '@/pages/financial/crypto-deposit-withdraw/withdraw/modal';

import { useTableSearchParams } from '@/hooks/use-table-search-params';
import { TransactionsToolbar } from '../../transactions-toolbar';
import { CryptocurrencyWithdrawalTableRow } from './cryptocurrency-withdrawal-table-row';
import { CryptocurrencyWithdrawalFilters } from './filters';
import { defaultValues, getFormSchema, type FormValues } from './schema';

// ----------------------------------------------------------------------

interface CryptocurrencyWithdrawalProps {
  segments: ReactNode;
}

// ----------------------------------------------------------------------

export const CryptocurrencyWithdrawal: FC<CryptocurrencyWithdrawalProps> = ({ segments }) => {
  // The row opens the same details the financial section shows, minus the
  // decisions — this page is where a user's history is read, not acted on.
  const [selectedRow, setSelectedRow] = useState<string | null>(null);
  const [modalStep, setModalStep] = useState<WithdrawModalStep | null>(null);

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
  const params = useTableSearchParams<MappedSearchCryptoWithdrawalsInput, FormValues>({
    control: methods.control,
    filterFields: ['status_types', 'currency_types'],
    table,
  });

  const { data, isFetching } = useSearchCryptoWithdrawals(
    {
      user_uuids: [id!],
      ...params,
    },
    {
      query: {
        enabled: Boolean(id),
      },
    }
  );

  const rows = data?.rows ?? [];

  // Only the columns the endpoint can sort by carry an `id`.
  const TABLE_HEAD: TableHeadCellProps<SearchWithdrawsSortColumnsType>[] = [
    { label: t('row') },
    { label: t('cryptocurrency') },
    { label: t('amount'), id: 'amount' },
    { label: t('service-fee') },
    { label: t('network-fee') },
    { label: t('value-in-toman') },
    { label: t('destination-address') },
    { label: t('transfer-type') },
    { label: t('registration-date'), id: 'created_at' },
    { label: t('update-date'), id: 'updated_at' },
    { label: t('status') },
  ];

  return (
    <>
      <Form methods={methods}>
        <TransactionsToolbar segments={segments}>
          <CryptocurrencyWithdrawalFilters />
        </TransactionsToolbar>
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
                  <CryptocurrencyWithdrawalTableRow
                    rowNumber={table.page * table.rowsPerPage + index + 1}
                    key={row.id}
                    row={row}
                    onRowAction={() => {
                      setSelectedRow(row.id);
                      setModalStep('DETAILS');
                    }}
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
      <WithdrawModals
        id={selectedRow}
        step={modalStep}
        onStep={setModalStep}
        onClose={() => {
          setModalStep(null);
          setSelectedRow(null);
        }}
        actionable={false}
      />
    </>
  );
};
