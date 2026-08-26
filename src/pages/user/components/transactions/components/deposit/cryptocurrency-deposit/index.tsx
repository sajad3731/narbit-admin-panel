import type { SearchDepositsSortColumnsType } from '@/api/generated/api';
import type { TableHeadCellProps } from '@/components/table';
import type { MappedSearchCryptoDepositsInput } from '@/domains/crypto/mappers/search-crypto-deposits.mapper';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState, type FC, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';

import { Table, TableBody } from '@mui/material';

import { useParams } from '@/routes/hooks';

import { useSearchCryptoDeposits } from '@/domains/crypto/hooks/useSearchCryptoDeposits';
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
  DepositModals,
  type DepositModalStep,
} from '@/pages/financial/crypto-deposit-withdraw/deposit/modal';

import { useTableSearchParams } from '@/hooks/use-table-search-params';
import { TransactionsToolbar } from '../../transactions-toolbar';
import { CryptocurrencyDepositTableRow } from './cryptocurrency-deposit-table-row';
import { CryptocurrencyDepositFilters } from './filters';
import { defaultValues, getFormSchema, type FormValues } from './schema';

// ----------------------------------------------------------------------

interface CryptocurrencyDepositProps {
  segments: ReactNode;
}

// ----------------------------------------------------------------------

export const CryptocurrencyDeposit: FC<CryptocurrencyDepositProps> = ({ segments }) => {
  // The row opens the same details the financial section shows, minus the
  // decisions — this page is where a user's history is read, not acted on.
  const [selectedRow, setSelectedRow] = useState<string | null>(null);
  const [modalStep, setModalStep] = useState<DepositModalStep | null>(null);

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
  const params = useTableSearchParams<MappedSearchCryptoDepositsInput, FormValues>({
    control: methods.control,
    filterFields: ['status_types', 'currency_types'],
    table,
  });

  const { data, isFetching } = useSearchCryptoDeposits(
    { user_uuids: [id!], ...params },
    {
      query: {
        enabled: Boolean(id),
      },
    }
  );

  const rows = data?.rows ?? [];

  // Only the columns the endpoint can sort by carry an `id`.
  const TABLE_HEAD: TableHeadCellProps<SearchDepositsSortColumnsType>[] = [
    { label: t('row') },
    { label: t('cryptocurrency') },
    { label: t('amount'), id: 'amount' },
    { label: t('value-in-toman') },
    { label: t('confirmations') },
    { label: t('registration-date'), id: 'created_at' },
    { label: t('update-date'), id: 'updated_at' },
    { label: t('status') },
  ];

  return (
    <>
      <Form methods={methods}>
        <TransactionsToolbar segments={segments}>
          <CryptocurrencyDepositFilters />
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
                  <CryptocurrencyDepositTableRow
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
      <DepositModals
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
