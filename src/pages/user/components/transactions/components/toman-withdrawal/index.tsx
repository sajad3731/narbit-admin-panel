import type { TableHeadCellProps } from 'src/components/table';
import type { MappedUserOtcTrades } from 'src/domains/otc/mappers/user-otc-trades.mapper';
import type { MappedSearchWithdrawalsInput } from 'src/domains/withdrawal/mappers/search-withdrawals.mapper';

import { useMemo, type FC } from 'react';
import { RefreshCw } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Stack, Table, Button, TableBody } from '@mui/material';

import { useParams } from 'src/routes/hooks';

import { cleanEmptyParams } from 'src/utils/clean-empty-params';

import { useTranslate } from 'src/locales';
import { useSearchWithdrawals } from 'src/domains/withdrawal/hooks/useSearchWithdrawals';

import { Form } from 'src/components/hook-form';
import { Scrollbar } from 'src/components/scrollbar';
import {
  useTable,
  TableNoData,
  TableSkeleton,
  TableHeadCustom,
  TablePaginationCustom,
} from 'src/components/table';

import { SearchForm } from './search-form';
import { TomanWithdrawalTableRow } from './toman-withdrawal-table-row';
import { getFormSchema, defaultValues, type FormValues } from './schema';

export const TomanWithdrawal: FC = () => {
  const { t } = useTranslate('common');

  const { id } = useParams();

  const table = useTable({
    defaultOrderBy: 'createdAt',
    defaultOrder: 'desc',
    defaultRowsPerPage: 10,
  });

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t)),
    defaultValues,
  });

  const bank = useWatch({ control: methods.control, name: 'bank' });
  const status = useWatch({ control: methods.control, name: 'status' });
  const from = useWatch({ control: methods.control, name: 'date' });

  const rawParams = useMemo(
    () =>
      ({
        page: table.page,
        rowsPerPage: table.rowsPerPage,
        order: table.order,
        orderBy: table.orderBy,
        userId: id,
        bank,
        status,
        from,
        to: from,
      }) as MappedSearchWithdrawalsInput,
    [table.page, table.rowsPerPage, table.order, table.orderBy, id, bank, status, from]
  );

  const params: MappedSearchWithdrawalsInput = useMemo(
    () => cleanEmptyParams(rawParams),
    [rawParams]
  );

  const { data, refetch, isFetching } = useSearchWithdrawals(params);
  const rows = data?.rows ?? [];

  const TABLE_HEAD: TableHeadCellProps<keyof MappedUserOtcTrades>[] = [
    { label: t('row'), id: 'id' },
    { label: t('bank') },
    { label: t('registration-date') },
    { label: t('update-date') },
    { label: t('amount') },
    { label: t('fee') },
    { label: t('sheba') },
    { label: t('card-number') },
    { label: t('tracking-code') },
    { label: t('status'), id: 'status' },
  ];

  return (
    <>
      <Form methods={methods}>
        <SearchForm
          leftSection={
            <Stack direction="row" alignItems="center" justifyContent="end" height="100%">
              <Button
                startIcon={<RefreshCw size={16} />}
                onClick={() => refetch()}
                variant="contained"
                size="large"
              >
                {t('update')}
              </Button>
            </Stack>
          }
        />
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
                  <TomanWithdrawalTableRow
                    rowNumber={table.page * table.rowsPerPage + index + 1}
                    key={row.id}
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
        count={data?.total || 0}
        rowsPerPage={table.rowsPerPage}
        onPageChange={table.onChangePage}
        onRowsPerPageChange={table.onChangeRowsPerPage}
      />
    </>
  );
};
