import type { SearchDepositsSortColumnsType } from '@/api/generated/api';
import type { TableHeadCellProps } from '@/components/table';
import type { MappedSearchCryptoDepositsInput } from '@/domains/crypto/mappers/search-crypto-deposits.mapper';
import type { FormValues } from './schema';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState, type FC } from 'react';
import { useForm } from 'react-hook-form';

import { Table, TableBody } from '@mui/material';

import { useSearchCryptoDeposits } from '@/domains/crypto/hooks/useSearchCryptoDeposits';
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

import { cryptoDepositsSearchConfig } from '@/configs/search-configs';
import { useTableSearchParams } from '@/hooks/use-table-search-params';
import { ApproveModal } from './modal/approve';
import { RejectModal } from './modal/reject';
import { defaultValues, getFormSchema } from './schema';
import { SearchForm } from './table/search-form';
import { CryptoDepositTableRow } from './table/table-row';

export const CryptoDeposit: FC = () => {
  // =============== STATES =============== //
  const [selectedRow, setSelectedRow] = useState<string | null>(null);
  const [modalType, setModalType] = useState<'APPROVE' | 'REJECT' | null>(null);

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const table = useTable({
    defaultOrderBy: 'created_at',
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
  const params = useTableSearchParams<MappedSearchCryptoDepositsInput, FormValues>({
    control: methods.control,
    searchField: 'search',
    filterFields: ['status_type'],
    searchConfig: cryptoDepositsSearchConfig,
    table,
  });

  const { data, isFetching } = useSearchCryptoDeposits(params);
  const rows = data?.rows ?? [];

  // Only the columns the endpoint can sort by carry an `id`.
  const TABLE_HEAD: TableHeadCellProps<SearchDepositsSortColumnsType>[] = [
    { label: t('row') },
    { label: t('name') },
    { label: t('cryptocurrency') },
    { label: t('amount'), id: 'amount' },
    { label: t('value-in-toman') },
    { label: t('confirmations') },
    { label: t('creation-date'), id: 'created_at' },
    { label: t('update-date'), id: 'updated_at' },
    { label: t('status') },
    { label: t('action') },
  ];

  const closeModal = () => {
    setModalType(null);
    setSelectedRow(null);
  };

  return (
    <>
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
                  <CryptoDepositTableRow
                    key={row.id}
                    row={row}
                    rowNumber={table.page * table.rowsPerPage + index + 1}
                    onDepositConfirmation={() => {
                      setSelectedRow(row.id);
                      setModalType('APPROVE');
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
        open={modalType === 'APPROVE'}
        onClose={closeModal}
        id={selectedRow}
        onReject={() => setModalType('REJECT')}
      />
      <RejectModal open={modalType === 'REJECT'} onClose={closeModal} id={selectedRow} />
    </>
  );
};
