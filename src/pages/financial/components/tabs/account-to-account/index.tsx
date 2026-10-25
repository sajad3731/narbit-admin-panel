import type { TableHeadCellProps } from '@/components/table';
import type {
  MappedSearchDeposits,
  MappedSearchDepositsInput,
} from '@/domains/deposits/mappers/search-deposits.mapper';
import type { FormValues } from './schema';

import { zodResolver } from '@hookform/resolvers/zod';
import { type FC, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Table, TableBody } from '@mui/material';

import { financialSearchConfig } from '@/configs/search-configs';
import { useSearchDeposits } from '@/domains/deposits/hooks/useSearchDeposits';
import { useTranslate } from '@/locales';

import { Form } from '@/components/hook-form/form-provider';
import { Scrollbar } from '@/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from '@/components/table';

import { useTableSearchParams } from '@/hooks/use-table-search-params';
import { ApproveModal } from './modal/approve';
import { RejectModal } from './modal/reject';
import { defaultValues, getFormSchema } from './schema';
import { SearchForm } from './table/search-form';
import { AccountToAccountTableRow } from './table/table-row';
import ManualTransaction from './modal/manual-transaction';

// ------------------------------------------------------------ //

export const AccountToAccount: FC = () => {
  // =============== STATES =============== //
  const [selectedRow, setSelectedRow] = useState<string | null>(null);
  const [modalType, setModalType] = useState<'ACCEPT' | 'REJECT' | 'MANUAL_TRANSACTION' | null>(
    null
  );

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const table = useTable({
    defaultOrderBy: 'createdAt',
    defaultOrder: 'desc',
    defaultRowsPerPage: 10,
  });

  // =============== TABLE DATA =============== //
  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t) as any),
    defaultValues,
    mode: 'onSubmit',
  });

  // ── Params ───────────────────────────────────────────────────────────────
  const params = useTableSearchParams<MappedSearchDepositsInput, FormValues>({
    control: methods.control,
    searchField: 'search',
    filterFields: ['status', 'bank', 'type'],
    searchConfig: financialSearchConfig,
    table,
  });

  const { data, isFetching } = useSearchDeposits(params);

  const rows = data?.rows ?? [];

  const TABLE_HEAD: TableHeadCellProps<keyof MappedSearchDeposits>[] = [
    { label: t('row') },
    { label: t('name') },
    { label: t('bank') },
    { label: t('sheba') },
    { label: t('status'), id: 'status' },
    { label: t('deposit-amount'), id: 'amount' },
    { label: t('deposit-type') },
    { label: t('ref-id'), id: 'bankTransactionId' },
    { label: t('tracking-code'), id: 'paymentServiceTransactionId' },
    { label: t('created-at'), id: 'createdAt' },
    { label: t('update'), id: 'updatedAt' },
    { label: t('action') },
  ];

  const openManualTransactionModal = () => {
    setModalType('MANUAL_TRANSACTION');
  };

  return (
    <>
      <Form methods={methods}>
        <SearchForm openManualTransactionModal={openManualTransactionModal} />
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
                  <AccountToAccountTableRow
                    key={row.id}
                    row={row}
                    rowNumber={table.page * table.rowsPerPage + index + 1}
                    onPaymentConfirmation={() => {
                      setSelectedRow(row.id);
                      setModalType('ACCEPT');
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

      {/* مدال‌ها */}
      <ApproveModal
        open={modalType === 'ACCEPT'}
        onClose={() => {
          setModalType(null);
          setSelectedRow(null);
        }}
        id={selectedRow}
        onReject={() => {
          setModalType('REJECT');
        }}
      />
      <RejectModal
        open={modalType === 'REJECT'}
        onClose={() => {
          setModalType(null);
          setSelectedRow(null);
        }}
        id={selectedRow}
      />

      <ManualTransaction
        open={modalType === 'MANUAL_TRANSACTION'}
        onClose={() => {
          setModalType(null);
        }}
      />
    </>
  );
};
