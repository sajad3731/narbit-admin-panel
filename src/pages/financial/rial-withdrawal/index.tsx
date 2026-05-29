import type { TableHeadCellProps } from 'src/components/table';
import type {
  MappedSearchWithdrawals,
  MappedSearchWithdrawalsInput,
} from 'src/domains/withdrawal/mappers/search-withdrawals.mapper';
import type { FormValues } from './schema';

import { zodResolver } from '@hookform/resolvers/zod';
import { useDebounce } from 'minimal-shared/hooks';
import { type FC, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { Table, TableBody } from '@mui/material';

import { useSearchDetector } from 'src/hooks/use-search-detector';

import { cleanEmptyParams } from 'src/utils/clean-empty-params';

import { withdrawalsSearchConfig } from 'src/configs/search-configs';
import { useSearchWithdrawals } from 'src/domains/withdrawal/hooks/useSearchWithdrawals';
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

import { defaultValues, getFormSchema } from './schema';
import { SearchForm } from './table/search-form';
import { RialWithdrawalTableRow } from './table/table-row';

// ------------------------------------------------------------ //

export const RialWithdrawal: FC = () => {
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
                  <RialWithdrawalTableRow
                    key={row.id}
                    row={row}
                    rowNumber={table.page * table.rowsPerPage + index + 1}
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
