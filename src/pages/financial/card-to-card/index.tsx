import type { TableHeadCellProps } from 'src/components/table';
import type { MappedSearchDepositsInput } from 'src/domains/deposits/mappers/search-deposits.mapper';
import type { FormValues } from './schema';

import { zodResolver } from '@hookform/resolvers/zod';
import { type FC, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Table, TableBody } from '@mui/material';

import { financialSearchConfig } from 'src/configs/search-configs';
import { useSearchDeposits } from 'src/domains/deposits/hooks/useSearchDeposits';
import { useTranslate } from 'src/locales';

import { Form } from 'src/components/hook-form/form-provider';
import { Scrollbar } from 'src/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from 'src/components/table';

import { useTableSearchParams } from 'src/hooks/use-table-search-params';
import { ApproveModal } from './modal/approve';
import { RejectModal } from './modal/reject';
import { defaultValues, getFormSchema } from './schema';
import { SearchForm } from './table/search-form';
import { CardToCardTableRow } from './table/table-row';

// ------------------------------------------------------------ //

export const CardToCard: FC = () => {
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
    mode: 'onBlur',
  });

  // ── Params ───────────────────────────────────────────────────────────────
  const params = useTableSearchParams<MappedSearchDepositsInput, FormValues>({
    control: methods.control,
    searchField: 'search',
    filterFields: ['status', 'bank'],
    searchConfig: financialSearchConfig,
    table,
  });

  const { data, isFetching } = useSearchDeposits({ type: 'CARD_TO_CARD', ...params });
  const rows = data?.rows ?? [];

  const TABLE_HEAD: TableHeadCellProps<any>[] = [
    { label: t('row') },
    { label: t('name'), id: 'name' },
    { label: t('bank'), id: 'bank' },
    { label: t('card-number'), id: 'sheba' },
    { label: t('status'), id: 'status' },
    { label: t('deposit-amount') },
    { label: t('tracking-code'), id: 'tracking-code' },
    { label: t('creation-date'), id: 'creation-date' },
    { label: t('update'), id: 'update' },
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
            {isFetching ? (
              <TableSkeleton rowCount={table.rowsPerPage} cellCount={TABLE_HEAD.length} />
            ) : (
              <>
                {rows.map((row, index) => (
                  <CardToCardTableRow
                    key={row.id}
                    row={row}
                    rowNumber={table.page * table.rowsPerPage + index + 1}
                    onRowAction={() => {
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
