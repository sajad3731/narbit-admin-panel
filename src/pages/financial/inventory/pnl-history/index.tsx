import type { TableHeadCellProps } from '@/components/table';
import type { MappedInventoryPnlTransactionsInput } from '@/domains/inventory/mappers/inventory-pnl-transactions.mapper';
import type { FC } from 'react';
import type { PnlHistoryFiltersValues } from './schema';

import { zodResolver } from '@hookform/resolvers/zod';
import dayjs from 'dayjs';
import { ChartLine } from 'lucide-react';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';

import { Box, LinearProgress, Paper, Stack, Table, TableBody } from '@mui/material';

import { useTranslate } from '@/locales';
import { paths } from '@/routes/paths';

import { saveBlob, signedAmountSxColor } from '@/utils/ui';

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
import { useExportInventoryPnlTransactionsCsv } from '@/domains/inventory/hooks/useExportInventoryPnlTransactionsCsv';
import { useInventoryPnlTransactions } from '@/domains/inventory/hooks/useInventoryPnlTransactions';
import { useResetPageOnChange } from '@/hooks/use-reset-page-on-change';
import { useTableSearchParams } from '@/hooks/use-table-search-params';

import { Figure, StatPanel, StatRow } from '../components/stat-row';
import { PnlReportSection } from './components/pnl-report-table';
import { PnlRow } from './components/pnl-row';
import { PnlToolbar } from './components/pnl-toolbar';
import { getPnlHistoryFiltersSchema, pnlHistoryFiltersDefaults } from './schema';

// ----------------------------------------------------------------------

/**
 * Every topup and withdrawal held against the average price of its side over
 * the period — bought below it or sold above it is a profit. The endpoint sends
 * the whole set, so the table pages it here.
 */
const InventoryPnlHistoryPage: FC = () => {
  const { t } = useTranslate('common');

  const table = useTable({ defaultRowsPerPage: 25 });

  // Built once per locale — rebuilding the zod schema on every render is waste.
  const formSchema = useMemo(() => getPnlHistoryFiltersSchema(t), [t]);

  const methods = useForm<PnlHistoryFiltersValues>({
    resolver: zodResolver(formSchema as any),
    defaultValues: pnlHistoryFiltersDefaults,
    mode: 'onSubmit',
  });

  // No `table`: the endpoint does not page, so only the filters go to it.
  const params = useTableSearchParams<MappedInventoryPnlTransactionsInput, PnlHistoryFiltersValues>(
    {
      control: methods.control,
      filterFields: ['side_types', 'period_from', 'period_to'],
    }
  );
  useResetPageOnChange(table, [params]);

  const { data, isLoading, isFetching } = useInventoryPnlTransactions(params, {
    query: { placeholderData: (previous) => previous },
  });
  const items = data?.items ?? [];
  const pageItems = items.slice(
    table.page * table.rowsPerPage,
    (table.page + 1) * table.rowsPerPage
  );
  const isRefetching = isFetching && !isLoading;

  // Today, whatever the filters — one day, from midnight to the next.
  const today = useMemo(() => dayjs().startOf('day').toISOString(), []);
  const { data: todays, isLoading: todaysLoading } = useInventoryPnlTransactions({
    period_from: today,
    period_to: today,
  });

  const { mutateAsync: exportCsv, isPending: isExporting } = useExportInventoryPnlTransactionsCsv();

  const handleExport = async () => {
    try {
      const csv = await exportCsv(params);
      // A byte-order mark, so Excel reads the Persian text as UTF-8.
      saveBlob(
        new Blob([`\uFEFF${csv.replace(/^\uFEFF/, '')}`], { type: 'text/csv;charset=utf-8;' }),
        'inventory-pnl-history.csv'
      );
    } catch {
      // global toast handled by the axios interceptor
    }
  };

  const TABLE_HEAD: TableHeadCellProps<string>[] = [
    { label: t('row') },
    { label: t('inventory.occurred-at') },
    { label: t('inventory.provider') },
    { label: t('currency') },
    { label: t('inventory.trade-side') },
    { label: t('inventory.amount') },
    { label: t('inventory.loss-limit-price') },
    { label: t('inventory.settlement-price') },
    { label: t('inventory.pnl') },
  ];

  return (
    <Stack direction="column" sx={{ width: '100%', rowGap: 3, my: 3 }}>
      <CustomBreadcrumbs
        heading={t('inventory.pnl-history')}
        links={[
          { name: t('inventory.dashboard-title'), href: paths.financial.inventory.root },
          { name: t('inventory.pnl-history') },
        ]}
      />

      <Box
        sx={{
          display: 'grid',
          gap: { xs: 1.5, sm: 2 },
          gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
        }}
      >
        <StatPanel>
          <StatRow
            icon={<ChartLine />}
            label={t('inventory.total-pnl')}
            value={
              <Figure
                value={data?.total_profit_or_loss}
                color={signedAmountSxColor(data?.total_profit_or_loss)}
                loading={isLoading}
              />
            }
          />
        </StatPanel>
        <StatPanel>
          <StatRow
            icon={<ChartLine />}
            label={t('inventory.today-pnl')}
            value={
              <Figure
                value={todays?.total_profit_or_loss}
                color={signedAmountSxColor(todays?.total_profit_or_loss)}
                loading={todaysLoading}
              />
            }
          />
        </StatPanel>
      </Box>

      {/* Its own endpoint, so a role without it still keeps the list below. */}
      <Can perm={PERM.otcGetInventoryPnlReport}>
        <PnlReportSection
          period_from={params.period_from}
          period_to={params.period_to}
          dense={table.dense}
        />
      </Can>

      <Paper>
        <Form methods={methods}>
          <PnlToolbar exporting={isExporting} onExport={() => void handleExport()} />
        </Form>

        {/* The slot keeps its height, so the table does not jump as the bar comes and goes. */}
        <Box sx={{ height: 2 }}>{isRefetching && <LinearProgress sx={{ height: 2 }} />}</Box>

        <Scrollbar>
          <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 1000 }}>
            <TableHeadCustom headCells={TABLE_HEAD} />
            <TableBody
              sx={{ opacity: isRefetching ? 0.5 : 1, transition: 'opacity 150ms ease-in-out' }}
            >
              {isLoading ? (
                <TableSkeleton rowCount={table.rowsPerPage} cellCount={TABLE_HEAD.length} />
              ) : (
                <>
                  {pageItems.map((row, index) => (
                    <PnlRow
                      key={row.otc_provider_inventory_movement_uuid}
                      row={row}
                      rowNumber={table.page * table.rowsPerPage + index + 1}
                    />
                  ))}
                  <TableNoData notFound={!items.length} />
                </>
              )}
            </TableBody>
          </Table>
        </Scrollbar>

        <TablePaginationCustom
          page={table.page}
          count={data?.total_count || 0}
          rowsPerPage={table.rowsPerPage}
          rowsPerPageOptions={[25, 50, 100, 200]}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Paper>
    </Stack>
  );
};

export default InventoryPnlHistoryPage;
