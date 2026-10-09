import type { TableHeadCellProps } from '@/components/table';
import type {
  MappedSearchWithdrawals,
  MappedSearchWithdrawalsInput,
} from '@/domains/withdrawal/mappers/search-withdrawals.mapper';
import type { FormValues } from './schema';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState, type FC } from 'react';
import { useForm } from 'react-hook-form';

import { Table, TableBody } from '@mui/material';

import { useSearchWithdrawals } from '@/domains/withdrawal/hooks/useSearchWithdrawals';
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

import { withdrawalsSearchConfig } from '@/configs/search-configs';
import { useTableSearchParams } from '@/hooks/use-table-search-params';
import { defaultValues, getFormSchema } from './schema';
import { SearchForm } from './table/search-form';
import { RialWithdrawalTableRow } from './table/table-row';
import { ApproveModal } from './modal/approve';
import { RejectModal } from './modal/reject';
import NewFiatWithdrawModal from './modal/new-fiat-withdraw';
import ManualFiatWithdrawModal from './modal/manual-fiat-withdraw';

export const RialWithdrawal: FC = () => {
  // =============== STATES =============== //
  const [selectedRow, setSelectedRow] = useState<string | null>(null);
  const [modalType, setModalType] = useState<
    'ACCEPT' | 'REJECT' | 'NEW_WITHDRAW' | 'MANUAL_WITHDRAW' | null
  >(null);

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
    mode: 'onBlur',
  });

  // ── Params ───────────────────────────────────────────────────────────────
  const params = useTableSearchParams<MappedSearchWithdrawalsInput, FormValues>({
    control: methods.control,
    searchField: 'search',
    filterFields: ['status', 'bank'],
    searchConfig: withdrawalsSearchConfig,
    table,
  });

  const { data, isFetching } = useSearchWithdrawals(params);
  const rows = data?.rows ?? [];

  const TABLE_HEAD: TableHeadCellProps<keyof MappedSearchWithdrawals>[] = [
    { label: t('row') },
    { label: t('name') },
    { label: t('bank') },
    { label: t('status') },
    { label: t('deposit-amount') },
    { label: t('deposit-type') },
    { label: t('tracking-code') },
    { label: t('sheba') },
    { label: t('creation-date') },
    { label: t('action') },
  ];

  const openNewFiatWithdrawModal = () => {
    setModalType('NEW_WITHDRAW');
  };

  const openManualFiatWithdrawModal = () => {
    setModalType('MANUAL_WITHDRAW');
  };

  return (
    <>
      <Form methods={methods}>
        <SearchForm openNewFiatWithdrawModal={openNewFiatWithdrawModal} />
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
                  <RialWithdrawalTableRow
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
        openManualFiatWithdrawModal={openManualFiatWithdrawModal}
      />
      <RejectModal
        open={modalType === 'REJECT'}
        onClose={() => {
          setModalType(null);
          setSelectedRow(null);
        }}
        id={selectedRow}
      />

      <NewFiatWithdrawModal
        open={modalType === 'NEW_WITHDRAW'}
        onClose={() => {
          setModalType(null);
        }}
      />

      <ManualFiatWithdrawModal
        open={modalType === 'MANUAL_WITHDRAW'}
        id={selectedRow}
        onClose={() => {
          setModalType(null);
        }}
      />
    </>
  );
};
