import type { FormValues } from './schema';
import type { TableHeadCellProps } from 'src/components/table';
import type {
  MappedSearchWithdrawals,
  MappedSearchWithdrawalsInput,
} from 'src/domains/withdrawal/mappers/search-withdrawals.mapper';

import { type FC, useMemo } from 'react';
import { useDebounce } from 'minimal-shared/hooks';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Table, TableBody } from '@mui/material';

import { useSearchDetector } from 'src/hooks/use-search-detector';

import { cleanEmptyParams } from 'src/utils/clean-empty-params';

import { useTranslate } from 'src/locales';
import { withdrawalsSearchConfig } from 'src/configs/search-configs';
import { useSearchWithdrawals } from 'src/domains/withdrawal/hooks/useSearchWithdrawals';

import { Scrollbar } from 'src/components/scrollbar';
import { Form } from 'src/components/hook-form/form-provider';
import {
  useTable,
  TableNoData,
  TableSkeleton,
  TableHeadCustom,
  TablePaginationCustom,
} from 'src/components/table';

import { SearchForm } from './table/search-form';
import { defaultValues, getFormSchema } from './schema';
import { RialWithdrawalTableRow } from './table/table-row';

// ------------------------------------------------------------ //

export const RialWithdrawal: FC = () => {
  // =============== STATES =============== //
  // const [selectedRow, setSelectedRow] = useState<MappedSearchWithdrawals | null>(null);
  // const [modalType, setModalType] = useState<'ACCEPT' | 'REJECT' | null>(null);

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

  const search = useWatch({ control: methods.control, name: 'search' });
  const status = useWatch({ control: methods.control, name: 'status' });
  const bank = useWatch({ control: methods.control, name: 'bank' });

  const debouncedSearch = useDebounce(search || '', 500);

  const detectedSearch = useSearchDetector<keyof MappedSearchWithdrawalsInput>(
    debouncedSearch,
    withdrawalsSearchConfig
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
        ...(detectedSearch && { [detectedSearch.key]: detectedSearch.value }),
      }) as MappedSearchWithdrawalsInput,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      table.page,
      table.rowsPerPage,
      table.order,
      table.orderBy,
      status,
      bank,
      detectedSearch?.key,
      detectedSearch?.value,
    ]
  );

  const params: MappedSearchWithdrawalsInput = useMemo(
    () => cleanEmptyParams(rawParams),
    [rawParams]
  );

  const { data, isFetching, isPending } = useSearchWithdrawals(params);
  const isLoading = isFetching || isPending;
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
    // { label: t('action') },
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
                  <RialWithdrawalTableRow
                    key={row.id}
                    row={row}
                    rowNumber={table.page * table.rowsPerPage + index + 1}
                    showDetails={() => {
                      // setSelectedRow(row);
                      // setModalType('ACCEPT');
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
      {/* <OrderDetailsModal
        open={modalType === 'ACCEPT'}
        onClose={() => {
          setModalType(null);
          setSelectedRow(null);
        }}
        data={selectedRow}
      /> */}
    </>
  );
};
