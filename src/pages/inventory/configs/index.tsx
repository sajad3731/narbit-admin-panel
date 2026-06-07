import type { FC } from 'react';
import type { TableHeadCellProps } from 'src/components/table';
import type { MappedInventoryConfig } from 'src/domains/inventory/mappers/search-inventory-configs.mapper';

import { CirclePlus } from 'lucide-react';
import { useMemo, useState } from 'react';

import {
  Box,
  FormControlLabel,
  IconButton,
  Paper,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Typography,
} from '@mui/material';

import { useRouter } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';

import { fDateTime } from 'src/utils/format-time';

import { useSearchInventoryConfigs } from 'src/domains/inventory/hooks/useSearchInventoryConfigs';
import { useTranslate } from 'src/locales';
import { AccessForbidden } from 'src/pages/error/403';

import { Label } from 'src/components/label';
import { Scrollbar } from 'src/components/scrollbar';
import {
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  TableSkeleton,
  useTable,
} from 'src/components/table';

import { useRoles } from 'src/auth/context/use-roles';
import { hasOtcRead, hasOtcWrite } from 'src/auth/roles';

import { CreateConfigModal } from './components/create-config-modal';
import { HistoryDrawer } from './components/history-drawer';

const InventoryConfigsPage: FC = () => {
  const { t } = useTranslate('common');
  const { roles } = useRoles();
  const canRead = hasOtcRead(roles);
  const canWrite = hasOtcWrite(roles);
  const table = useTable({ defaultRowsPerPage: 25 });
  const { push } = useRouter();

  const [includeArchived, setIncludeArchived] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [historyTarget, setHistoryTarget] = useState<{
    providerName: string;
    currencyType: string;
  } | null>(null);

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
        alignItems="center"
        justifyContent="space-between"
        px={2}
        pt={2}
        gap={2}
        flexWrap="wrap"
      >
        <Typography variant="h5">{t('inventory.configs-title')}</Typography>
        <Stack direction="row" gap={2} alignItems="center">
          <FormControlLabel
            control={
              <Switch
                checked={includeArchived}
                onChange={(e) => setIncludeArchived(e.target.checked)}
              />
            }
            label={t('inventory.include-archived')}
          />
          {canWrite ? (
            <IconButton color="primary" onClick={() => setCreateOpen(true)} aria-label="create">
              <CirclePlus />
            </IconButton>
          ) : null}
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
                  <TableRow key={row.id} hover>
                    <TableCell>{row.providerName}</TableCell>
                    <TableCell>{row.currencyMeta?.persian_name ?? row.currencyType}</TableCell>
                    <TableCell>{row.desiredBalance}</TableCell>
                    <TableCell>
                      <Label color={row.trackMovements ? 'success' : 'default'} variant="soft">
                        {row.trackMovements ? t('active') : t('not-active')}
                      </Label>
                    </TableCell>
                    <TableCell>
                      <Label
                        color={row.enforcementMode === 'BLOCK_ON_EMPTY' ? 'error' : 'default'}
                        variant="soft"
                      >
                        {t(`inventory.enforcement-modes.${row.enforcementMode}`)}
                      </Label>
                    </TableCell>
                    <TableCell>{row.warnDeviationPercent ?? '—'}</TableCell>
                    <TableCell>{row.alertDeviationPercent ?? '—'}</TableCell>
                    <TableCell>{fDateTime(row.createdAt)}</TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="caption">{fDateTime(row.updatedAt)}</Typography>
                        {row.updatedByAdmin ? (
                          <Typography variant="caption" display="block" color="text.secondary">
                            {row.updatedByAdmin}
                          </Typography>
                        ) : null}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" gap={0.5}>
                        {canWrite && !row.isArchived ? (
                          <Typography
                            variant="caption"
                            sx={{ cursor: 'pointer', color: 'primary.main' }}
                            onClick={() =>
                              push(paths.content.inventory.configs.edit.replace(':uuid', row.id))
                            }
                          >
                            {t('inventory.edit-config')}
                          </Typography>
                        ) : null}
                        <Typography
                          variant="caption"
                          sx={{ cursor: 'pointer', color: 'primary.main' }}
                          onClick={() =>
                            setHistoryTarget({
                              providerName: row.providerName,
                              currencyType: row.currencyType,
                            })
                          }
                        >
                          {t('inventory.view-history')}
                        </Typography>
                      </Stack>
                    </TableCell>
                  </TableRow>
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
