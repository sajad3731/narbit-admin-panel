import type { TableHeadCellProps } from '@/components/table';
import type { MappedSearchInventoryMovementsInput } from '@/domains/inventory/mappers/search-inventory-movements.mapper';
import type { FC } from 'react';
import type { TransactionsFiltersValues } from './schema';

import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Box, Button, LinearProgress, Paper, Stack, Table, TableBody } from '@mui/material';

import { useTranslate } from '@/locales';
import { paths } from '@/routes/paths';

import { saveBlob } from '@/utils/ui';

import { useRoles } from '@/auth/context/use-roles';
import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { CustomBreadcrumbs } from '@/components/custom-breadcrumbs';
import { Form } from '@/components/hook-form';
import { Scrollbar } from '@/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from '@/components/table';
import { useExportInventoryMovementsCsv } from '@/domains/inventory/hooks/useExportInventoryMovementsCsv';
import { useInventoryDashboard } from '@/domains/inventory/hooks/useInventoryDashboard';
import { useSearchInventoryMovements } from '@/domains/inventory/hooks/useSearchInventoryMovements';
import { useTableSearchParams } from '@/hooks/use-table-search-params';

import { ManualTransactionDialog } from './components/manual-transaction-dialog';
import { TransactionRow } from './components/transaction-row';
import { TransactionsToolbar } from './components/transactions-toolbar';
import { getTransactionsFiltersSchema, transactionsFiltersDefaults } from './schema';

// ----------------------------------------------------------------------

/**
 * Every movement of every provider's inventory — users' trades filling against
 * it, stock bought and sold on the market, corrections and the initial seed.
 * The side is the platform's: stock coming in was bought, stock going out sold.
 */
const InventoryTransactionsPage: FC = () => {
  const { t } = useTranslate('common');
  const { can } = useRoles();

  const table = useTable({ defaultRowsPerPage: 25 });

  const [manualOpen, setManualOpen] = useState(false);

  // Built once per locale — rebuilding the zod schema on every render is waste.
  const formSchema = useMemo(() => getTransactionsFiltersSchema(t), [t]);

  const methods = useForm<TransactionsFiltersValues>({
    resolver: zodResolver(formSchema as any),
    defaultValues: transactionsFiltersDefaults,
    mode: 'onSubmit',
  });

  const params = useTableSearchParams<
    MappedSearchInventoryMovementsInput,
    TransactionsFiltersValues
  >({
    control: methods.control,
    filterFields: ['provider_name', 'side_type', 'date_from', 'date_to'],
    table,
  });

  // A page, filter or sort change keeps the rows on screen until the new ones
  // arrive — skeletons only on the very first load, a bar over the table after.
  const { data, isLoading, isFetching } = useSearchInventoryMovements(params, {
    query: { placeholderData: (previous) => previous },
  });
  const rows = data?.rows ?? [];
  const isRefetching = isFetching && !isLoading;

  // The pairs fill the provider filter and the manual record's pickers; a role
  // that cannot list them goes without the filter.
  const { data: dashboard } = useInventoryDashboard(undefined, {
    query: { enabled: can(PERM.otcGetInventoryDashboard) },
  });
  const pairs = useMemo(() => dashboard?.rows ?? [], [dashboard]);
  const providers = useMemo(
    () => [...new Set(pairs.map(({ provider_name }) => provider_name))],
    [pairs]
  );

  const { mutateAsync: exportCsv, isPending: isExporting } = useExportInventoryMovementsCsv();

  const handleExport = async () => {
    try {
      const csv = await exportCsv(params);
      // A byte-order mark, so Excel reads the Persian text as UTF-8.
      saveBlob(
        new Blob([`\uFEFF${csv.replace(/^\uFEFF/, '')}`], { type: 'text/csv;charset=utf-8;' }),
        'inventory-transactions.csv'
      );
    } catch {
      // global toast handled by the axios interceptor
    }
  };

  // Only the columns the endpoint can sort by carry an `id`.
  const TABLE_HEAD: TableHeadCellProps<string>[] = [
    { label: t('row') },
    { label: t('currency') },
    { label: t('inventory.trade-side') },
    { label: t('inventory.flow-type') },
    { label: t('inventory.amount') },
    { label: t('inventory.value-in-usdt') },
    { label: t('inventory.unit-price') },
    { label: t('inventory.total') },
    { label: t('inventory.occurred-at'), id: 'occurred_at' },
  ];

  return (
    <Stack direction="column" sx={{ width: '100%', rowGap: 3, my: 3 }}>
      <CustomBreadcrumbs
        heading={t('inventory.transactions')}
        links={[
          { name: t('inventory.dashboard-title'), href: paths.financial.inventory.root },
          { name: t('inventory.transactions') },
        ]}
        action={
          // Provider and currency are picked from the dashboard's pairs, so the
          // flow needs that list as well as the trade fill itself.
          <Can allOf={[PERM.otcGetInventoryDashboard, PERM.otcRecordManualTradeFill]}>
            <Button
              variant="outlined"
              startIcon={<Plus size={20} />}
              onClick={() => setManualOpen(true)}
            >
              {t('manual-transaction-submit')}
            </Button>
          </Can>
        }
      />

      <Paper>
        <Form methods={methods}>
          <TransactionsToolbar
            providers={providers}
            exporting={isExporting}
            onExport={() => void handleExport()}
          />
        </Form>

        {/* The slot keeps its height, so the table does not jump as the bar comes and goes. */}
        <Box sx={{ height: 2 }}>{isRefetching && <LinearProgress sx={{ height: 2 }} />}</Box>

        <Scrollbar>
          <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 900 }}>
            <TableHeadCustom
              order={table.order}
              orderBy={table.orderBy}
              headCells={TABLE_HEAD}
              onSort={table.onSort}
            />
            <TableBody
              sx={{ opacity: isRefetching ? 0.5 : 1, transition: 'opacity 150ms ease-in-out' }}
            >
              {isLoading ? (
                <TableSkeleton rowCount={table.rowsPerPage} cellCount={TABLE_HEAD.length} />
              ) : (
                <>
                  {rows.map((row, index) => (
                    <TransactionRow
                      key={row.otc_provider_inventory_movement_uuid}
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
          rowsPerPageOptions={[25, 50, 100, 200]}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Paper>

      <ManualTransactionDialog
        open={manualOpen}
        pairs={pairs}
        onClose={() => setManualOpen(false)}
      />
    </Stack>
  );
};

export default InventoryTransactionsPage;
