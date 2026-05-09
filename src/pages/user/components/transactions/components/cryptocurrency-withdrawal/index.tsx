import type { TableHeadCellProps } from 'src/components/table';
import type { MappedUserOtcTrades } from 'src/domains/otc/mappers/user-otc-trades.mapper';

import { type FC } from 'react';
import { RefreshCw } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Stack, Table, Button, TableBody } from '@mui/material';

import { useParams } from 'src/routes/hooks';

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
import { FormSchema, defaultValues, type FormValues } from './schema';

export const CryptocurrencyWithdrawal: FC = () => {
  const { t } = useTranslate('common');

  const { id } = useParams();

  const table = useTable();

  const methods = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues,
  });

  // const { cryptocurrency, network, status, date} = methods.watch();

  const { data, refetch, isPending, isFetching } = useUserOtcTrades(
    {
      id,
      ...table,
    },
    {
      query: {
        enabled: Boolean(id),
      },
    }
  );
  const rows = data?.rows ?? [];
  const isLoading = isPending || isFetching;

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
            {isLoading ? (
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
