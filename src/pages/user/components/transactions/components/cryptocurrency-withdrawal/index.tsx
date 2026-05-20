import type { TableHeadCellProps } from 'src/components/table';
import type {
  MappedUserOtcTrades,
  MappedUserOtcTradesInput,
} from 'src/domains/otc/mappers/user-otc-trades.mapper';

import { useMemo, type FC } from 'react';
import { RefreshCw } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Stack, Table, Button, TableBody } from '@mui/material';

import { useParams } from 'src/routes/hooks';

import { cleanEmptyParams } from 'src/utils/clean-empty-params';

import { useTranslate } from 'src/locales';
import { useUserOtcTrades } from 'src/domains/otc/hooks/useUserOtcTrades';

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
import { getFormSchema, defaultValues, type FormValues } from './schema';

export const CryptocurrencyWithdrawal: FC = () => {
  const { t } = useTranslate('common');

  const { id } = useParams();

  const table = useTable();

  const methods = useForm<FormValues>({
    resolver: zodResolver(getFormSchema(t)),
    defaultValues,
  });

  const network = useWatch({ control: methods.control, name: 'network' });
  const cryptocurrency = useWatch({ control: methods.control, name: 'cryptocurrency' });
  const date = useWatch({ control: methods.control, name: 'date' });
  const status = useWatch({ control: methods.control, name: 'status' });

  const rawParams = useMemo(
    () => ({
      page: table.page,
      rowsPerPage: table.rowsPerPage,
      order: table.order,
      orderBy: table.orderBy,
      id,
      network,
      date,
      cryptocurrency,
      status,
    }),
    [
      table.page,
      table.rowsPerPage,
      table.order,
      table.orderBy,
      id,
      network,
      date,
      cryptocurrency,
      status,
    ]
  );

  const params: MappedUserOtcTradesInput = useMemo(() => cleanEmptyParams(rawParams), [rawParams]);

  const { data, refetch, isFetching } = useUserOtcTrades(params);
  const rows = data?.rows ?? [];

  const onSubmit = (values: FormValues) => {
    console.log('فرم معتبر است ✅', data);
  };

  const TABLE_HEAD: TableHeadCellProps<keyof MappedUserOtcTrades | ''>[] = [
    { label: t('row'), id: 'id' },
    { label: t('cryptocurrency'), id: '' },
    { label: t('creation-date'), id: '' },
    { label: t('update'), id: '' },
    { label: t('amount'), id: '' },
    { label: t('network'), id: '' },
    { label: t('fee'), id: '' },
    { label: t('source-wallet'), id: '' },
    { label: t('status'), id: 'status' },
    { label: t('action'), id: '' },
  ];

  return (
    <>
      <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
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
              <TableNoData notFound={!rows.length} />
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
