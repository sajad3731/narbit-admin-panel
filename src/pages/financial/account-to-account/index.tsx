import type { FormValues } from './schema';
import type { TableHeadCellProps } from 'src/components/table';
import type {
  MappedSearchDeposits,
  MappedSearchDepositsInput,
} from 'src/domains/deposits/mappers/search-deposits.mapper';

import { type FC, useMemo, useState } from 'react';
import { useDebounce } from 'minimal-shared/hooks';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Table, TableBody } from '@mui/material';

import { useSearchDetector } from 'src/hooks/use-search-detector';

import { cleanEmptyParams } from 'src/utils/clean-empty-params';

import { useTranslate } from 'src/locales';
import { financialSearchConfig } from 'src/configs/search-configs';
import { useSearchDeposits } from 'src/domains/deposits/hooks/useSearchDeposits';

import { Scrollbar } from 'src/components/scrollbar';
import { Form } from 'src/components/hook-form/form-provider';
import {
  useTable,
  TableNoData,
  TableSkeleton,
  TableHeadCustom,
  TablePaginationCustom,
} from 'src/components/table';

import { RejectModal } from './modal/reject';
import { ApproveModal } from './modal/approve';
import { SearchForm } from './table/search-form';
import { defaultValues, getFormSchema } from './schema';
import { AccountToAccountTableRow } from './table/table-row';

// ------------------------------------------------------------ //

export const AccountToAccount: FC = () => {
  // =============== STATES =============== //
  const [selectedRow, setSelectedRow] = useState<string | null>(null);
  const [modalType, setModalType] = useState<'ACCEPT' | 'REJECT' | null>(null);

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

  const search = useWatch({ control: methods.control, name: 'search' });
  const status = useWatch({ control: methods.control, name: 'status' });
  const bank = useWatch({ control: methods.control, name: 'bank' });
  const type = useWatch({ control: methods.control, name: 'type' });

  const debouncedSearch = useDebounce(search || '', 500);

  const detectedSearch = useSearchDetector<keyof MappedSearchDepositsInput>(
    debouncedSearch,
    financialSearchConfig
  );

  const rawParams = useMemo(
    () =>
      ({
        page: table.page,
        rowsPerPage: table.rowsPerPage,
        order: table.order,
        orderBy: table.orderBy,
        status,
        bank,
        type,
        ...(detectedSearch && { [detectedSearch.key]: detectedSearch.value }),
      }) as MappedSearchDepositsInput,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      table.page,
      table.rowsPerPage,
      table.order,
      table.orderBy,
      status,
      bank,
      type,
      detectedSearch?.key,
      detectedSearch?.value,
    ]
  );

  const params: MappedSearchDepositsInput = useMemo(() => cleanEmptyParams(rawParams), [rawParams]);

  const { data, isFetching, isPending } = useSearchDeposits(params);
  const isLoading = isFetching || isPending;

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
            {isLoading ? (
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
    </>
  );
};
