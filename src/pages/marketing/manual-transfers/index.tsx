import type { MappedSearchManualTransfersInput } from '@/domains/marketing/mappers/search-manual-transfers.mapper';
import type { TableHeadCellProps } from '@/components/table';
import type { ManualTransfersFiltersValues } from './schema';
import type { FC } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';

import { CirclePlus } from 'lucide-react';

import { Button, Grid, Paper, Stack, Table, TableBody, Typography } from '@mui/material';

import { useTranslate } from '@/locales';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { searchManualTransfersConfig } from '@/configs/search-configs';
import { useSearchManualTransfers } from '@/domains/marketing/hooks/useSearchManualTransfers';
import { useTableSearchParams } from '@/hooks/use-table-search-params';

import { Form } from '@/components/hook-form';
import { Scrollbar } from '@/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from '@/components/table';

import { ManualTransfersToolbar } from './components/manual-transfers-toolbar';
import { CreateManualTransferModal } from './components/modals/create-manual-transfer-modal';
import { TransferDetailsModal } from './components/modals/transfer-details-modal';
import { ManualTransferRow } from './components/table/manual-transfer-row';
import { getManualTransfersFiltersSchema, manualTransfersFiltersDefaults } from './schema';

const FILTER_FIELDS = [
  'currency_types',
  'manual_transfer_types',
  'audience_types',
  'created_at_from',
  'created_at_to',
] as const;

/**
 * Manual transfers — credit an admin sends straight into users' accounts, out
 * of an account that belongs to a user rather than to the platform. One row is
 * one send: the same amount to every recipient it names, either a handful of
 * accounts typed in by phone or a list resolved from an uploaded file.
 */
const ManualTransfersPage: FC = () => {
  const { t } = useTranslate('common');

  const table = useTable({ defaultRowsPerPage: 25, defaultOrderBy: 'createdAt' });

  const [createOpen, setCreateOpen] = useState(false);
  const [detailsId, setDetailsId] = useState<string | null>(null);

  // Built once per locale — rebuilding the zod schema on every render is waste.
  const formSchema = useMemo(() => getManualTransfersFiltersSchema(t), [t]);

  const methods = useForm<ManualTransfersFiltersValues>({
    resolver: zodResolver(formSchema as any),
    defaultValues: manualTransfersFiltersDefaults,
    mode: 'onSubmit',
  });

  const params = useTableSearchParams<
    MappedSearchManualTransfersInput,
    ManualTransfersFiltersValues
  >({
    control: methods.control,
    searchField: 'search',
    filterFields: [...FILTER_FIELDS],
    searchConfig: searchManualTransfersConfig,
    table,
  });

  const { data, isFetching } = useSearchManualTransfers(params);
  const rows = data?.rows ?? [];

  // Only the columns the endpoint can sort by carry an `id`.
  const TABLE_HEAD: TableHeadCellProps<string>[] = [
    { label: t('row') },
    { label: t('manual-transfer.transfer-title'), id: 'title' },
    { label: t('manual-transfer.transfer-type') },
    { label: t('manual-transfer.audience-type') },
    { label: t('currency') },
    { label: t('manual-transfer.amount-per-recipient'), id: 'amountPerRecipient' },
    { label: t('manual-transfer.recipient-count'), id: 'recipientCount' },
    { label: t('manual-transfer.total-amount'), id: 'totalAmount' },
    { label: t('manual-transfer.notification') },
    { label: t('date'), id: 'createdAt' },
    { label: t('manual-transfer.created-by') },
    { label: t('action') },
  ];

  return (
    <Stack direction="column" sx={{ width: '100%', rowGap: 3, my: 3 }}>
      <Grid container spacing={1} sx={{ alignItems: 'center' }}>
        <Grid size={{ xs: 12, sm: 6, md: 'auto' }}>
          <Typography variant="h4">{t('manual-transfer.title')}</Typography>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 'auto' }} sx={{ marginInlineStart: { md: 'auto' } }}>
          {/* The dialog prices the transfer before sending it, and a transfer
              has no sender until the phone lookup resolves one — the schema
              requires the uuid, whatever the audience. All three are the
              minimum for finishing the flow, so a role short of any of them is
              offered a form it could never submit. */}
          <Can
            allOf={[
              PERM.userSearchUsers,
              PERM.marketingConfirmManualTransfer,
              PERM.marketingExecuteManualTransfer,
            ]}
          >
            <Button
              variant="contained"
              startIcon={<CirclePlus size={18} />}
              onClick={() => setCreateOpen(true)}
              fullWidth
            >
              {t('manual-transfer.new-transfer')}
            </Button>
          </Can>
        </Grid>
      </Grid>

      <Paper>
        <Form methods={methods}>
          <ManualTransfersToolbar />
        </Form>

        <Scrollbar>
          <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 1600 }}>
            <TableHeadCustom
              order={table.order}
              orderBy={table.orderBy}
              headCells={TABLE_HEAD}
              onSort={table.onSort}
            />
            <TableBody>
              {isFetching ? (
                <TableSkeleton rowCount={table.rowsPerPage} cellCount={TABLE_HEAD.length} />
              ) : (
                <>
                  {rows.map((row, index) => (
                    <ManualTransferRow
                      key={row.id}
                      row={row}
                      rowNumber={table.page * table.rowsPerPage + index + 1}
                      onShowDetails={() => setDetailsId(row.id)}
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
          rowsPerPageOptions={[25, 50, 100, 200]}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Paper>

      <CreateManualTransferModal open={createOpen} onClose={() => setCreateOpen(false)} />
      <TransferDetailsModal
        open={!!detailsId}
        manualTransferId={detailsId}
        onClose={() => setDetailsId(null)}
      />
    </Stack>
  );
};

export default ManualTransfersPage;
