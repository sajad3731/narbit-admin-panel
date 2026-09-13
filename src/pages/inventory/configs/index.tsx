import type { FC } from 'react';
import type { TableHeadCellProps } from '@/components/table';
import type { MappedInventoryConfig } from '@/domains/inventory/mappers/search-inventory-configs.mapper';

import { CirclePlus } from 'lucide-react';
import { useMemo, useState } from 'react';

import {
  FormControlLabel,
  IconButton,
  Paper,
  Stack,
  Switch,
  Table,
  TableBody,
  Typography,
} from '@mui/material';

import { useRouter } from '@/routes/hooks';
import { paths } from '@/routes/paths';

import { useSearchInventoryConfigs } from '@/domains/inventory/hooks/useSearchInventoryConfigs';
import { useTranslate } from '@/locales';
import { AccessForbidden } from '@/pages/error/403';

import { Scrollbar } from '@/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from '@/components/table';

import { useResetPageOnChange } from '@/hooks/use-reset-page-on-change';

import { Can } from '@/auth/guard';
import { PERM } from '@/auth/permissions.generated';
import { useRoles } from '@/auth/context/use-roles';

import { CreateConfigModal } from './components/create-config-modal';
import { HistoryDrawer } from './components/history-drawer';
import { ConfigsTableRow } from './components/table/table-row';

const InventoryConfigsPage: FC = () => {
  const { t } = useTranslate('common');
  const { can } = useRoles();
  // Gated on this page's own endpoint, not on holding any OTC role: the
  // domain composite let a role that cannot call this endpoint open the page
  // and meet a 403 from the API instead of the forbidden screen.
  const canRead = can(PERM.otcSearchOtcProviderInventoryConfigs);
  const table = useTable({ defaultRowsPerPage: 25 });
  const { push } = useRouter();

  const [includeArchived, setIncludeArchived] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [historyTarget, setHistoryTarget] = useState<{
    providerName: string;
    currencyType: string;
  } | null>(null);

  useResetPageOnChange(table, [includeArchived]);

  const queryParams = useMemo(
    () => ({
      page: table.page,
      rowsPerPage: table.rowsPerPage,
      includeArchived,
    }),
    [table.page, table.rowsPerPage, includeArchived]
  );

  const { data, isFetching } = useSearchInventoryConfigs(queryParams);
  const rows: MappedInventoryConfig[] = data?.rows ?? [];

  const TABLE_HEAD: TableHeadCellProps<string>[] = [
    { label: t('inventory.provider') },
    { label: t('inventory.currency') },
    { label: t('inventory.desired-balance') },
    { label: t('inventory.track-movements') },
    { label: t('inventory.enforcement-mode') },
    { label: t('inventory.warn-deviation-percent') },
    { label: t('inventory.alert-deviation-percent') },
    { label: t('created-at') },
    { label: t('update-date') },
    { label: t('inventory.actions') },
  ];

  if (!canRead) {
    return <AccessForbidden />;
  }

  return (
    <Paper>
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2,
          pt: 2,
          gap: 2,
          flexWrap: 'wrap',
        }}
      >
        <Typography variant="h5">{t('inventory.configs-title')}</Typography>
        <Stack
          direction="row"
          sx={{
            gap: 2,
            alignItems: 'center',
          }}
        >
          <FormControlLabel
            control={
              <Switch
                checked={includeArchived}
                onChange={(e) => setIncludeArchived(e.target.checked)}
              />
            }
            label={t('inventory.include-archived')}
          />
          <Can perm={PERM.otcCreateOtcProviderInventoryConfig}>
            <IconButton color="primary" onClick={() => setCreateOpen(true)} aria-label="create">
              <CirclePlus />
            </IconButton>
          </Can>
        </Stack>
      </Stack>
      <Scrollbar>
        <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 1100 }}>
          <TableHeadCustom headCells={TABLE_HEAD} />
          <TableBody>
            {isFetching ? (
              <TableSkeleton rowCount={table.rowsPerPage} cellCount={TABLE_HEAD.length} />
            ) : (
              <>
                {rows.map((row) => (
                  <ConfigsTableRow
                    key={row.id}
                    row={row}
                    onEdit={() =>
                      push(paths.financial.inventory.configs.edit.replace(':uuid', row.id))
                    }
                    onViewHistory={() =>
                      setHistoryTarget({
                        providerName: row.providerName,
                        currencyType: row.currencyType,
                      })
                    }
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
      <CreateConfigModal open={createOpen} onClose={() => setCreateOpen(false)} />
      <HistoryDrawer
        open={Boolean(historyTarget)}
        onClose={() => setHistoryTarget(null)}
        providerName={historyTarget?.providerName ?? null}
        currencyType={historyTarget?.currencyType ?? null}
      />
    </Paper>
  );
};

export default InventoryConfigsPage;
