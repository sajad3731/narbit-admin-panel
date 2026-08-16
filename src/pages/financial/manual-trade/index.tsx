import type { ManualTradeSortFieldType } from '@/api/generated/api';
import type { TableHeadCellProps } from '@/components/table';
import type { MappedSearchManualTradesInput } from '@/domains/report/mappers/search-manual-trades.mapper';
import type { FormValues } from './components/schema';

import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useMemo, useState, type FC } from 'react';
import { useForm } from 'react-hook-form';

import { Button, Paper, Stack, Table, TableBody, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';

import { Form } from '@/components/hook-form/form-provider';
import { Scrollbar } from '@/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from '@/components/table';

import { searchConfig } from '@/configs/search-configs';
import { useSearchManualTrades } from '@/domains/report/hooks/useSearchManualTrades';
import { useTableSearchParams } from '@/hooks/use-table-search-params';
import { ManualTradeModal } from './components/modal';
import { defaultValues, getFormSchema } from './components/schema';
import { SearchForm } from './components/table/search-form';
import { ManualTradeTableRow } from './components/table/table-row';

// ----------------------------------------------------------------------

const ManualTrade: FC = () => {
  // =============== STATES =============== //
  // `null` is a create, a uuid is an edit — `undefined` keeps the dialog closed.
  const [editedTrade, setEditedTrade] = useState<string | null | undefined>(undefined);

  // =============== HOOKS =============== //
  const { t } = useTranslate('common');
  const table = useTable({
    defaultOrderBy: 'created_at',
    defaultOrder: 'desc',
    defaultRowsPerPage: 10,
  });

  // =============== FORM =============== //
  const formSchema = useMemo(() => getFormSchema(t), [t]);

  const methods = useForm<FormValues>({
    resolver: zodResolver(formSchema as any),
    defaultValues,
    mode: 'onBlur',
  });

  // =============== API CALL =============== //
  // ── Params ───────────────────────────────────────────────────────────────
  const params = useTableSearchParams<MappedSearchManualTradesInput, FormValues>({
    control: methods.control,
    searchField: 'search',
    filterFields: ['status_types', 'created_at_from', 'created_at_to'],
    searchConfig,
    table,
  });

  const { data, isFetching } = useSearchManualTrades(params);
  const rows = data?.rows ?? [];

  // =============== TABLE DATA =============== //
  // Only the columns the endpoint can sort by carry an `id`.
  const TABLE_HEAD: TableHeadCellProps<ManualTradeSortFieldType>[] = [
    { label: t('payment-currency') },
    { label: t('payment-amount') },
    { label: t('received-currency') },
    { label: t('received-amount') },
    { label: t('unit-price') },
    { label: t('status'), id: 'status_type' },
    { label: t('registration-date'), id: 'created_at' },
    { label: t('user') },
    { label: t('action') },
  ];

  return (
    <>
      <Stack
        direction="column"
        sx={{
          width: '100%',
          rowGap: 3,
          my: 3,
        }}
      >
        <Stack
          direction="row"
          sx={{
            width: '100%',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Typography variant="h4">{t('manual-trades')}</Typography>
          <Can perm={PERM.reportCreateManualTrade}>
            <Button
              variant="contained"
              startIcon={<Plus size={18} />}
              onClick={() => setEditedTrade(null)}
            >
              {t('new-trade')}
            </Button>
          </Can>
        </Stack>

        <Paper className="ss02">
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
                    {rows.map((row) => (
                      <ManualTradeTableRow
                        key={row.id}
                        row={row}
                        onEdit={() => setEditedTrade(row.id)}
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
            count={data?.total_count || 0}
            rowsPerPage={table.rowsPerPage}
            onPageChange={table.onChangePage}
            onRowsPerPageChange={table.onChangeRowsPerPage}
          />
        </Paper>
      </Stack>

      <ManualTradeModal
        open={editedTrade !== undefined}
        id={editedTrade}
        onClose={() => setEditedTrade(undefined)}
      />
    </>
  );
};

export default ManualTrade;
